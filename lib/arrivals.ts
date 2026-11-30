import { JOURNEY_GATE, STOPS } from './garden.ts';

/** Etapit, jotka voi ylittää omin askelin (portti on yläraja, Madrid ja Málaga ovat vain yhteinen saapuminen). */
export const REACHABLE = STOPS.filter((s) => s.at > 0 && s.at <= JOURNEY_GATE);

/** Päivä, jona keiju ylitti kunkin etapin (kertyneet askeleet päivittäin). */
export function arrivalDays(rows: { day: string; steps: number }[]): Record<string, string> {
  const out: Record<string, string> = {};
  const sorted = [...rows].sort((a, b) => (a.day < b.day ? -1 : 1));
  let sum = 0;
  let i = 0;
  for (const r of sorted) {
    sum += r.steps;
    while (i < REACHABLE.length && sum >= REACHABLE[i].at) out[REACHABLE[i++].name] = r.day;
  }
  return out;
}

export type F = { id: string; name: string; totalSteps: number; arrivals: Record<string, string> };
export type StopReport<T extends F = F> = { stop: (typeof STOPS)[number]; first: { day: string; fairies: T[] } | null; here: T[] };

/** Etappikohtainen raportti: kuka ehti ensin ja ketkä ovat parhaillaan samassa kaupungissa (bileet, kun heitä on vähintään 2). */
export function stopReports<T extends F>(fairies: T[]): StopReport<T>[] {
  return REACHABLE.map((stop, i) => {
    const days = fairies.filter((f) => f.arrivals[stop.name]).map((f) => f.arrivals[stop.name]);
    const day = days.length ? days.reduce((a, b) => (a < b ? a : b)) : null;
    const first = day ? { day, fairies: fairies.filter((f) => f.arrivals[stop.name] === day) } : null;
    const next = REACHABLE[i + 1];
    const here = fairies.filter((f) => f.totalSteps >= stop.at && (!next || f.totalSteps < next.at));
    return { stop, first, here };
  });
}
