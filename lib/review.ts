import { kindOf, sportPointsOf } from './garden.ts';

/** Urheilupäivän tarkistusraja: pisteet eivät muutu, mutta ylläpito näkee poikkeuksellisen raskaat päivät. */
export const SPORT_REVIEW_PTS = 8;

type W = { fairy_id: string; day: string; sport: string; minutes: number };
export type HeavyDay = { fairyId: string; day: string; pts: number; mins: number; sports: string };

export function heavySportDays(ws: W[], limit = SPORT_REVIEW_PTS): HeavyDay[] {
  const groups = new Map<string, W[]>();
  for (const w of ws) if (kindOf(w.sport) === 'urheilu') groups.set(`${w.fairy_id}|${w.day}`, [...(groups.get(`${w.fairy_id}|${w.day}`) ?? []), w]);
  const out: HeavyDay[] = [];
  for (const [k, list] of groups) {
    const pts = sportPointsOf(list);
    if (pts < limit) continue;
    const [fairyId, day] = k.split('|');
    const bySport = new Map<string, number>();
    for (const w of list) bySport.set(w.sport, (bySport.get(w.sport) ?? 0) + w.minutes);
    out.push({ fairyId, day, pts, mins: list.reduce((a, w) => a + w.minutes, 0), sports: [...bySport].map(([s, m]) => `${s} ${m} min`).join(', ') });
  }
  return out.sort((a, b) => (a.day < b.day ? 1 : -1));
}
