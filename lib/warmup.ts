import { WARMUP_START, weekStart } from './garden.ts';

export type WarmRow = { fairy_id: string; day: string; steps: number };
export type WarmFairy = { id: string; total: number; today: number; week: number };

const dayNum = (d: string) => Math.floor(Date.parse(`${d}T00:00:00Z`) / 86_400_000);

/** Lämmittelyn luvut: kunkin keijun askeleet yhteensä, tänään ja tällä viikolla (maanantaista tähän päivään). */
export function warmupStats(rows: WarmRow[], today: string, ids: string[]) {
  const wk = weekStart(today);
  const per: WarmFairy[] = ids.map((id) => {
    const mine = rows.filter((r) => r.fairy_id === id && r.day <= today);
    return {
      id,
      total: mine.reduce((a, r) => a + r.steps, 0),
      today: mine.filter((r) => r.day === today).reduce((a, r) => a + r.steps, 0),
      week: mine.filter((r) => r.day >= wk).reduce((a, r) => a + r.steps, 0),
    };
  });
  const days = Math.max(1, dayNum(today) - dayNum(WARMUP_START) + 1);
  const groupTotal = per.reduce((a, f) => a + f.total, 0);
  return { per, groupTotal, days, weekStart: wk };
}
