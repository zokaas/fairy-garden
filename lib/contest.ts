import 'server-only';
import { getSettings } from './settings';
import { CONTEST_START, helsinkiDay } from './garden';

/** Kausi 2 päättyy oletuksena 31.5.2027 (ennen päätöstapahtumaa); ylläpito voi muuttaa sen. */
export const DEFAULT_END = '2027-05-31T23:59:00+03:00';

export async function getContest() {
  const cfg = await getSettings(['contest_end', 'contest_prize']);
  // Vanhan kauden tallennettu päättymisaika (ennen nykyisen kauden alkua) ohitetaan.
  const stored = cfg.contest_end && !Number.isNaN(Date.parse(cfg.contest_end)) && cfg.contest_end.slice(0, 10) >= CONTEST_START ? cfg.contest_end : null;
  const end = stored ?? DEFAULT_END;
  return { end, prize: cfg.contest_prize ?? '', over: Date.now() >= Date.parse(end), start: CONTEST_START, started: helsinkiDay() >= CONTEST_START };
}
