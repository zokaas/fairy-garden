import { CONTEST_START, SEASON_END, dayBefore, kindOf, weekStart } from './garden.ts';

/** Viikon haaste: vaihtuu joka maanantai ja palkitsee suhteessa (ei kaikki tai ei mitään). Edistyminen lasketaan viikon (ma–su) datasta. */
export const HAASTE_MAX_PTS = 5;

export type WeekData = {
  /** Päivän askeleet viikon päiville (avain yyyy-MM-dd). */
  steps: Map<string, number>;
  /** Viikon liikuntakirjaukset. */
  work: { day: string; sport: string; minutes: number }[];
  /** Lajit, jotka keiju on kirjannut ennen tätä viikkoa (kaudella). */
  priorSports: Set<string>;
};

export type Haaste = { id: string; emoji: string; title: string; text: string; target: number; unit: string; progress: (d: WeekData) => number };

const sport = (d: WeekData) => d.work.filter((w) => kindOf(w.sport) === 'urheilu');
const creative = (d: WeekData) => d.work.filter((w) => kindOf(w.sport) === 'luova');
const days = (rows: { day: string }[]) => new Set(rows.map((r) => r.day)).size;
const distinct = (rows: { sport: string }[]) => new Set(rows.map((r) => r.sport)).size;
const stepDays = (d: WeekData, min: number) => [...d.steps.values()].filter((v) => v >= min).length;
const OUTDOOR = new Set(['Juoksu', 'Vaellus', 'Pyöräily', 'Hiihto', 'Laskettelu', 'Lumilautailu']);
const WATER = new Set(['Uinti', 'Vesijuoksu']);
const GYM = new Set(['Sali', 'Kuntopiiri', 'Crossfit', 'Ryhmäliikunta']);

/** Haasteet kiertävät tässä järjestyksessä (noin 17 viikkoa, ei toistoa ennen kuin lista loppuu). */
export const HAASTEET: Haaste[] = [
  { id: 'uusi-laji', emoji: '🆕', title: 'Uusi laji', text: 'Kokeile lajia, jota et ole vielä kirjannut tällä kaudella.', target: 1, unit: 'uutta lajia', progress: (d) => new Set(sport(d).map((w) => w.sport).filter((s) => !d.priorSports.has(s))).size },
  { id: 'askel12', emoji: '👟', title: 'Askelviikko', text: 'Kävele vähintään 12 000 askelta kolmena päivänä.', target: 3, unit: 'päivää', progress: (d) => stepDays(d, 12_000) },
  { id: 'ulkona', emoji: '🌲', title: 'Ulos!', text: 'Liiku ulkona (juoksu, vaellus, pyöräily, hiihto tai laskettelu) kolmena päivänä.', target: 3, unit: 'päivää', progress: (d) => days(sport(d).filter((w) => OUTDOOR.has(w.sport))) },
  { id: 'kolme-lajia', emoji: '🎲', title: 'Kolme eri lajia', text: 'Tee kolmea eri urheilulajia tällä viikolla.', target: 3, unit: 'lajia', progress: (d) => distinct(sport(d)) },
  { id: 'luova3', emoji: '🎨', title: 'Luova viikko', text: 'Kirjaa kolme eri luovaa harrastusta.', target: 3, unit: 'harrastusta', progress: (d) => distinct(creative(d)) },
  { id: 'liike150', emoji: '⏱️', title: 'Liikuntatunnit', text: 'Liiku yhteensä 150 minuuttia.', target: 150, unit: 'min', progress: (d) => sport(d).reduce((a, w) => a + w.minutes, 0) },
  { id: 'pitka', emoji: '🚀', title: 'Pitkä päivä', text: 'Kävele yhtenä päivänä vähintään 15 000 askelta.', target: 1, unit: 'päivää', progress: (d) => stepDays(d, 15_000) },
  { id: 'treeni5', emoji: '💪', title: 'Viisi treenipäivää', text: 'Kirjaa urheilua viitenä eri päivänä.', target: 5, unit: 'päivää', progress: (d) => days(sport(d)) },
  { id: 'vesi', emoji: '🌊', title: 'Vesiviikko', text: 'Uinti tai vesijuoksu kahtena päivänä.', target: 2, unit: 'päivää', progress: (d) => days(sport(d).filter((w) => WATER.has(w.sport))) },
  { id: 'steps70', emoji: '🥾', title: 'Seitsemän tonnin viikko', text: 'Kävele 70 000 askelta viikossa.', target: 70_000, unit: 'askelta', progress: (d) => [...d.steps.values()].reduce((a, v) => a + v, 0) },
  { id: 'mieli', emoji: '🧘', title: 'Mielen viikko', text: 'Luova harrastus neljänä päivänä.', target: 4, unit: 'päivää', progress: (d) => days(creative(d)) },
  { id: 'voima', emoji: '🏋️', title: 'Voimaviikko', text: 'Sali, kuntopiiri, crossfit tai ryhmäliikunta kolmena päivänä.', target: 3, unit: 'päivää', progress: (d) => days(sport(d).filter((w) => GYM.has(w.sport))) },
  { id: 'tasainen', emoji: '🌷', title: 'Tasainen tahti', text: 'Vähintään 7 000 askelta viitenä päivänä.', target: 5, unit: 'päivää', progress: (d) => stepDays(d, 7_000) },
  { id: 'uusi-luova', emoji: '✨', title: 'Uusi harrastus', text: 'Kokeile luovaa harrastusta, jota et ole vielä kirjannut tällä kaudella.', target: 1, unit: 'uutta harrastusta', progress: (d) => new Set(creative(d).map((w) => w.sport).filter((s) => !d.priorSports.has(s))).size },
  { id: 'kaksi-treenia', emoji: '🔥', title: 'Tuplapäivä', text: 'Tee kahta eri lajia samana päivänä.', target: 1, unit: 'päivää', progress: (d) => { const per = new Map<string, Set<string>>(); for (const w of sport(d)) per.set(w.day, (per.get(w.day) ?? new Set()).add(w.sport)); return [...per.values()].filter((x) => x.size >= 2).length; } },
  { id: 'kymppi-viikko', emoji: '🌸', title: 'Kymppipäivät', text: 'Vähintään 10 000 askelta viitenä päivänä.', target: 5, unit: 'päivää', progress: (d) => stepDays(d, 10_000) },
  { id: 'kaikki', emoji: '🌈', title: 'Koko kirjo', text: 'Tee urheilua, luovaa ja kävele 8 000 askelta vähintään kahtena päivänä.', target: 3, unit: 'osaa', progress: (d) => (sport(d).length > 0 ? 1 : 0) + (creative(d).length > 0 ? 1 : 0) + (stepDays(d, 8_000) >= 2 ? 1 : 0) },
];

/** Kuinka monta viikkoa kaudella on: viikko lasketaan mukaan, jos siinä on vähintään 5 päivää ennen kauden loppua. */
export function haasteWeeks(): string[] {
  const out: string[] = [];
  let w = weekStart(CONTEST_START);
  for (let i = 0; i < 40; i++) {
    const fifth = new Date(`${w}T12:00:00Z`);
    fifth.setUTCDate(fifth.getUTCDate() + 4);
    if (fifth.toISOString().slice(0, 10) > SEASON_END) break;
    out.push(w);
    const n = new Date(`${w}T12:00:00Z`);
    n.setUTCDate(n.getUTCDate() + 7);
    w = n.toISOString().slice(0, 10);
  }
  return out;
}

/** Viikon haaste (viikon maanantai). Admin voi ohittaa tietyn viikon valinnan ({viikko: haasteen id}). Kauden viimeisellä lyhyellä viikolla ei ole haastetta. */
export function haasteFor(week: string, overrides: Record<string, string> = {}): Haaste | null {
  const weeks = haasteWeeks();
  const i = weeks.indexOf(weekStart(week));
  if (i < 0) return null;
  const forced = overrides[weeks[i]];
  return HAASTEET.find((h) => h.id === forced) ?? HAASTEET[i % HAASTEET.length];
}

/** Palkinto: suhteellinen, puolen pisteen tarkkuudella (ei kaikki tai ei mitään). */
export const haastePoints = (progress: number, target: number): number => Math.floor(HAASTE_MAX_PTS * Math.min(1, progress / target) * 2) / 2;

/** Viikon edistyminen ja pisteet yhdelle keijulle. */
export function haasteProgress(h: Haaste, week: string, steps: { day: string; steps: number }[], work: { day: string; sport: string; minutes: number }[]) {
  const end = new Date(`${week}T12:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 6);
  const endDay = end.toISOString().slice(0, 10);
  const inWeek = (d: string) => d >= week && d <= endDay;
  const sm = new Map<string, number>();
  for (const r of steps) if (inWeek(r.day)) sm.set(r.day, (sm.get(r.day) ?? 0) + r.steps);
  const wk = work.filter((w) => inWeek(w.day));
  const prior = new Set(work.filter((w) => w.day < week).map((w) => w.sport));
  const value = Math.round(h.progress({ steps: sm, work: wk, priorSports: prior }));
  return { value, pts: haastePoints(value, h.target) };
}

/** Kaikkien viikkojen haastepisteet tähän päivään asti. */
export function haastePointsTotal(steps: { day: string; steps: number }[], work: { day: string; sport: string; minutes: number }[], today: string, overrides: Record<string, string> = {}): number {
  let total = 0;
  for (const w of haasteWeeks()) {
    if (w > today) break;
    const h = haasteFor(w, overrides);
    if (h) total += haasteProgress(h, w, steps, work).pts;
  }
  return total;
}
export { dayBefore };
