import 'server-only';
import { cookies } from 'next/headers';
import { unstable_cache } from 'next/cache';
import { DATA_TAG } from '@/lib/cache';
import { db } from '@/lib/db';
import { DEMO, demoRows } from '@/lib/demo';
import { flowerDays, weekGoal, type WeekGoal } from '@/lib/weekly';
import { haasteFor, haastePointsTotal, haasteProgress } from '@/lib/haaste';
import { getSettings } from '@/lib/settings';
import { inWarmup, INACTIVE_DAYS, CREATIVE_WEEK_CAP, creativeCountedMins, creativePointsOf, inContest, sportPointsOf, workoutPoints, ACTIVE_DAY, DAILY_GOAL, bestStreak, kindOf, dayBefore, helsinkiDay, points, sportPoints, growthIdx, stepPointsOf, streak, weekStart } from '@/lib/garden';
import { fairyRows } from '@/lib/names';
import { BADGES } from '@/lib/badges';
import { arrivalDays, stopReports } from '@/lib/arrivals';

export type HaasteView = { id: string; emoji: string; title: string; text: string; target: number; unit: string; value: number; pts: number };

export type Fairy = {
  id: string;
  name: string;
  mine: boolean;
  loginName: string;
  totalSteps: number;
  mins: number;
  today: number;
  pts: number;
  streak: number;
  hasSteps: boolean;
  lastSync: string | null;
  inactive: boolean;
  haaste: HaasteView | null;
  haastePts: number;
  avatarEmoji: string | null;
  avatarBg: string | null;
  avatarPath: string | null;
  avatarVer: string | null;
  avatarAcc: string | null;
  stageIdx: number;
  yesterday: number;
  badges: string[];
  arrivals: Record<string, string>;
  minsToday: number;
  sportMins: number;
  creativeMins: number;
  sportToday: number;
  creativeToday: number;
  goal: WeekGoal;
  flowers: number;
  lastWeek: { steps: number; mins: number };
  cheersToday: number;
  isAdmin: boolean;
  weekPts: number;
  week: { steps: number; activeDays: number; goalDays: number; mins: number; sessions: number; sportMins: number; creativeMins: number };
  bestDay: number;
  bestRun: number;
  workouts: number;
  cheersTotal: number;
  activeDays: number;
  avgSteps: number;
  stepPts: number;
  sportPts: number;
  sportOnlyPts: number;
  creativePts: number;
  creativeLeft: number;
  minsPtsToday: number;
  avgSession: number;
};

async function fetchRowsDb(strict: boolean) {
  const supabase = db();
  const [{ data: fairies, error: e1 }, { data: steps, error: e2 }, { data: workouts, error: e3 }, { data: cheers }] = await Promise.all([
    fairyRows('id, name, token, avatar_emoji, avatar_bg, avatar_path, avatar_acc, is_admin'),
    supabase.from('steps').select('fairy_id, day, steps, updated_at'),
    supabase.from('workouts').select('fairy_id, minutes, day, sport'),
    supabase.from('cheers').select('from_id, to_id, day'),
  ]);
  // Virheellistä tulosta ei saa jäädä välimuistiin: välimuistitettu haku heittää virheen, jolloin haetaan suoraan uudelleen.
  if (strict && (e1 || e2 || e3)) throw new Error('db');
  // Synkka tunnistetaan myös ennen kauden alkua: viimeisin synkka kaikista askelriveistä (kauden ulkopuolisetkin).
  const lastSync: Record<string, string> = {};
  for (const r of steps ?? []) if (!lastSync[r.fairy_id] || r.updated_at > lastSync[r.fairy_id]) lastSync[r.fairy_id] = r.updated_at;
  const pre = (steps ?? []).filter((r) => inWarmup(r.day)).map((r) => ({ fairy_id: r.fairy_id as string, day: r.day as string, steps: r.steps as number }));
  return { fairies: fairies ?? [], lastSync, pre, steps: (steps ?? []).filter((r) => inContest(r.day)), workouts: (workouts ?? []).filter((r) => inContest(r.day)), cheers: cheers ?? [] };
}

/** Jaettu data välimuistissa (30 s) ja tyhjennetään kirjoituksissa; ei sisällä käyttäjäkohtaista tietoa. */
const cachedRows = unstable_cache(() => fetchRowsDb(true), ['fg-rows-v2'], { revalidate: 30, tags: [DATA_TAG] });
const fetchRows = async () => {
  try {
    return await cachedRows();
  } catch {
    return fetchRowsDb(false);
  }
};

/** Piilottaa passiiviset keijut (ei synkannut 4 päivään); oma rivi näkyy aina. */
export const visibleBoard = (board: Fairy[]) => board.filter((b) => !b.inactive || b.mine);

export async function loadGarden() {
  const token = cookies().get('fg_token')?.value;
  const { fairies, steps, workouts, cheers, lastSync: lastAnyRaw } = DEMO ? { ...demoRows(), lastSync: {} as Record<string, string> } : await fetchRows();
  const lastAny = lastAnyRaw ?? {};
  const today = helsinkiDay();
  const wk = weekStart(today);
  let lastWk = wk;
  for (let i = 0; i < 7; i++) lastWk = dayBefore(lastWk);
  let lastSame = today; // sama viikonpäivä viime viikolla: verrataan kuluvaa viikkoa viime viikon samaan ajankohtaan
  for (let i = 0; i < 7; i++) lastSame = dayBefore(lastSame);
  let overrides: Record<string, string> = {};
  try {
    overrides = JSON.parse((await getSettings(['haaste'])).haaste ?? '{}') as Record<string, string>;
  } catch {
    overrides = {};
  }
  const thisWeekStart = weekStart(today);
  const board: Fairy[] = (fairies ?? [])
    .map((f) => {
      const st = (steps ?? []).filter((s) => s.fairy_id === f.id);
      const totalSteps = st.reduce((a, s) => a + s.steps, 0);
      const ws = (workouts ?? []).filter((w) => w.fairy_id === f.id);
      const mins = ws.reduce((a, w) => a + w.minutes, 0);
      const last = lastAny[f.id] ?? st.reduce<string | null>((a, s) => (!a || s.updated_at > a ? s.updated_at : a), null);
      const hPts = haastePointsTotal(st, ws, today, overrides);
      const pts = points(st, ws) + hPts;
      const curH = haasteFor(thisWeekStart, overrides);
      const curP = curH ? haasteProgress(curH, thisWeekStart, st, ws) : null;
      const stageIdx = growthIdx(flowerDays(st, ws));
      const stats = { totalSteps, bestDay: Math.max(0, ...st.map((x) => x.steps)), bestStreak: bestStreak(st), workouts: ws.length, mins, hasSteps: st.length > 0, stageIdx, flowers: flowerDays(st, ws), creativeMins: ws.filter((w) => kindOf(w.sport) === 'luova').reduce((a, w) => a + w.minutes, 0), sportKinds: new Set(ws.map((w) => w.sport)).size };
      return {
        id: f.id,
        name: f.name,
        loginName: f.login_name ?? f.name,
        mine: !!token && f.token === token,
        totalSteps,
        mins,
        today: st.find((s) => s.day === today)?.steps ?? 0,
        pts,
        streak: streak(st, today),
        hasSteps: st.length > 0 || !!lastAny[f.id],
        lastSync: last,
        haaste: curH && curP ? { id: curH.id, emoji: curH.emoji, title: curH.title, text: curH.text, target: curH.target, unit: curH.unit, value: curP.value, pts: curP.pts } : null,
        haastePts: hPts,
        inactive: !last || Date.now() - Date.parse(last) > INACTIVE_DAYS * 86_400_000,
        avatarEmoji: f.avatar_emoji,
        avatarBg: f.avatar_bg,
        avatarPath: f.avatar_path,
        avatarVer: f.avatar_path,
        avatarAcc: f.avatar_acc,
        isAdmin: !!f.is_admin,
        week: {
          steps: st.filter((x) => x.day >= wk).reduce((a, x) => a + x.steps, 0),
          activeDays: st.filter((x) => x.day >= wk && x.steps >= ACTIVE_DAY).length,
          goalDays: st.filter((x) => x.day >= wk && x.steps >= DAILY_GOAL).length,
          mins: ws.filter((w) => w.day >= wk).reduce((a, w) => a + w.minutes, 0),
          sessions: ws.filter((w) => w.day >= wk).length,
          sportMins: ws.filter((w) => w.day >= wk && kindOf(w.sport) === 'urheilu').reduce((a, w) => a + w.minutes, 0),
          creativeMins: ws.filter((w) => w.day >= wk && kindOf(w.sport) === 'luova').reduce((a, w) => a + w.minutes, 0),
        },
        weekPts: points(
          st.filter((x) => x.day >= wk),
          ws.filter((w) => w.day >= wk),
        ),
        bestDay: stats.bestDay,
        bestRun: stats.bestStreak,
        workouts: ws.length,
        activeDays: st.filter((x) => x.steps > 0).length,
        avgSteps: st.filter((x) => x.steps > 0).length ? Math.round(totalSteps / st.filter((x) => x.steps > 0).length) : 0,
        stepPts: stepPointsOf(st),
        sportPts: workoutPoints(ws),
        sportOnlyPts: sportPointsOf(ws),
        creativePts: creativePointsOf(ws),
        creativeLeft: Math.max(0, CREATIVE_WEEK_CAP - creativeCountedMins(ws.filter((w) => w.day >= wk))),
        minsPtsToday: workoutPoints(ws) - workoutPoints(ws.filter((w) => w.day !== today)),
        avgSession: ws.length ? Math.round(mins / ws.length) : 0,
        cheersTotal: (cheers ?? []).filter((c) => c.to_id === f.id).length,
        stageIdx,
        yesterday: st.find((x) => x.day === dayBefore(today))?.steps ?? 0,
        minsToday: ws.filter((w) => w.day === today).reduce((a, w) => a + w.minutes, 0),
        sportMins: ws.filter((w) => kindOf(w.sport) === 'urheilu').reduce((a, w) => a + w.minutes, 0),
        creativeMins: ws.filter((w) => kindOf(w.sport) === 'luova').reduce((a, w) => a + w.minutes, 0),
        sportToday: ws.filter((w) => w.day === today && kindOf(w.sport) === 'urheilu').reduce((a, w) => a + w.minutes, 0),
        creativeToday: ws.filter((w) => w.day === today && kindOf(w.sport) === 'luova').reduce((a, w) => a + w.minutes, 0),
        goal: weekGoal(st, ws, today),
        flowers: flowerDays(st, ws),
        lastWeek: {
          steps: st.filter((x) => x.day >= lastWk && x.day <= lastSame).reduce((a, x) => a + x.steps, 0),
          mins: ws.filter((w) => w.day >= lastWk && w.day <= lastSame).reduce((a, w) => a + w.minutes, 0),
        },
        cheersToday: (cheers ?? []).filter((c) => c.to_id === f.id && c.day === today).length,
        badges: BADGES.filter((b) => b.test(stats)).map((b) => b.id),
        arrivals: arrivalDays(st),
      };
    })
    .sort((a, b) => b.pts - a.pts);
  // Tienraivaaja-merkki: ensimmäisenä jollain etapilla
  for (const r of stopReports(board)) for (const f of r.first?.fairies ?? []) if (!f.badges.includes('tienraivaaja')) f.badges.push('tienraivaaja');
  const me = board.find((b) => b.mine) ?? null;
  return { board, me, myRank: board.findIndex((b) => b.mine) + 1 };
}

/** Raakadata tilastoja varten: kaikkien askeleet ja liikunnat. */
async function fetchRawDb(strict: boolean) {
  const supabase = db();
  const [{ data: steps, error: e1 }, { data: workouts, error: e2 }, { data: cheers }] = await Promise.all([
    supabase.from('steps').select('fairy_id, day, steps'),
    supabase.from('workouts').select('fairy_id, day, sport, minutes, created_at'),
    supabase.from('cheers').select('from_id, to_id, day'),
  ]);
  if (strict && (e1 || e2)) throw new Error('db');
  return { steps: ((steps ?? []) as import('./stats').StepRow[]).filter((r) => inContest(r.day)), workouts: ((workouts ?? []) as import('./stats').WorkRow[]).filter((r) => inContest(r.day)), cheers: (cheers ?? []) as { from_id: string; to_id: string; day: string }[] };
}

const cachedRaw = unstable_cache(() => fetchRawDb(true), ['fg-raw-v1'], { revalidate: 30, tags: [DATA_TAG] });
const fetchRaw = async () => {
  try {
    return await cachedRaw();
  } catch {
    return fetchRawDb(false);
  }
};

/** Lämmittelyn askelrivit (ennen kautta): kaikkien keijujen päiväaskeleet. */
export async function loadWarmup(): Promise<{ fairy_id: string; day: string; steps: number }[]> {
  if (DEMO) return demoRows().steps.filter((r) => inWarmup(r.day)).map((r) => ({ fairy_id: r.fairy_id, day: r.day, steps: r.steps }));
  return (await fetchRows()).pre ?? [];
}

export async function loadRaw() {
  if (DEMO) {
    const r = demoRows();
    return { steps: r.steps as import('./stats').StepRow[], workouts: r.workouts as import('./stats').WorkRow[], cheers: r.cheers as { from_id: string; to_id: string; day: string }[] };
  }
  return fetchRaw();
}
