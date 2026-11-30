/** 100-reissu Espanjaan (kauden palkinto): pe 3.9.–pe 10.9.2027. */
export const EVENT_DATE = '2027-09-03T12:00:00+02:00';
export const EVENT_END = '2027-09-10';
export const SPORTS = [
  'Sali', 'Kuntopiiri', 'Crossfit', 'Ryhmäliikunta',
  'Juoksu', 'Vaellus', 'Pyöräily', 'Spinning', 'Uinti', 'Vesijuoksu',
  'Jooga', 'Pilates', 'Tribe', 'Tanssi',
  'Tennis', 'Padel', 'Sulkapallo', 'Lentopallo',
  'Laskettelu', 'Lumilautailu', 'Hiihto', 'Kiipeily', 'Kamppailulaji', 'Muu urheilu',
] as const;
export const CREATIVE = [
  'Piirtäminen', 'Maalaus', 'Askartelu', 'Virkkaaminen', 'Neulominen', 'Ompelu', 'Keramiikka', 'Lukeminen', 'Kirjoittaminen', 'Soittaminen', 'Palapeli', 'Sudoku', 'Ristikot', 'Museo', 'Muu luova',
] as const;
export type Kind = 'urheilu' | 'luova';
/** Laji kuuluu luoviin harrastuksiin tai (oletuksena) urheiluun. */
export const kindOf = (sport: string): Kind => ((CREATIVE as readonly string[]).includes(sport) ? 'luova' : 'urheilu');

/** Matkamuistot aukeavat leimamäärän mukaan (ei erillisiä tasoja). Indeksi 0..5 kertoo montako porrasta on avattu. */
export const GROWTH = [0, 8, 22, 48, 80, 110] as const;
export const UNLOCKS = [
  { at: 8, text: 'Aurinkolasit 🕶️' },
  { at: 22, text: 'Sangria 🍹' },
  { at: 48, text: 'Flamencohame 💃' },
  { at: 80, text: 'Diskopallo 🪩' },
  { at: 110, text: 'Kultainen passi 👑' },
] as const;
export function growthIdx(flowers: number): number {
  let idx = 0;
  GROWTH.forEach((g, i) => { if (flowers >= g) idx = i; });
  return idx;
}

export const STEPS_PER_POINT = 2500;
export const MINUTES_PER_POINT = 30;

/** Askelpisteet yhdeltä päivältä: 1 piste / 2 500 askelta (alaspäin pyöristettynä). */
export const stepPoints = (steps: number) => Math.floor(steps / STEPS_PER_POINT);

/** Askelpisteet useilta päiviltä: jokainen päivä lasketaan erikseen ja pisteet summataan. */
export const stepPointsOf = (rows: { steps: number }[]) => rows.reduce((a, r) => a + stepPoints(r.steps), 0);

/** Liikuntapisteet: 1 piste / 30 min, puolikas piste (0,5) täydeltä 15 minuutilta. */
export const sportPoints = (workoutMinutes: number) => Math.floor(workoutMinutes / (MINUTES_PER_POINT / 2)) / 2;

/** Pistemäärä suomalaisittain: 7,5 */
export const fp = (n: number) => n.toLocaleString('fi-FI', { maximumFractionDigits: 1 });

/** Kausi 2 alkaa maanantaina 1.2.2027 ja päättyy 31.5.2027. Sitä edeltävät päivät eivät kerrytä mitään. */
export const CONTEST_START = '2027-02-01';
/** Kauden viimeinen päivä (oletus; päättymisaika on lisäksi ylläpidon asetus). */
export const SEASON_END = '2027-05-31';
export const inContest = (day: string) => day >= CONTEST_START;

/** Luovasta harrastuksesta saa pisteitä enintään 2 h viikossa. Urheilu ja askeleet ovat rajattomia. */
export const CREATIVE_WEEK_CAP = 120;

type Work = { day: string; sport: string; minutes: number };
const sumMin = (ws: Work[]) => ws.reduce((a, w) => a + w.minutes, 0);

/** Pisteisiin lasketut luovan minuutit: viikoittain enintään CREATIVE_WEEK_CAP. */
export function creativeCountedMins(ws: Work[]): number {
  const perWeek = new Map<string, number>();
  for (const w of ws) if (kindOf(w.sport) === 'luova') perWeek.set(weekStart(w.day), (perWeek.get(weekStart(w.day)) ?? 0) + w.minutes);
  return [...perWeek.values()].reduce((a, m) => a + Math.min(m, CREATIVE_WEEK_CAP), 0);
}

export const creativePointsOf = (ws: Work[]) => sportPoints(creativeCountedMins(ws));
/**
 * Urheilupisteet yhdelle suoritukselle (sama laji samana päivänä yhdistetään): ensimmäinen tunti täysillä (1 p / 30 min),
 * toinen tunti puolella (0,5 p / 30 min), sen jälkeen ei lisäpisteitä. Enintään 3 p suoritukselta.
 */
export const sessionPoints = (minutes: number) => sportPoints(Math.min(minutes, 60)) + Math.floor(Math.max(0, Math.min(minutes, 120) - 60) / 30) * 0.5;
export function sportPointsOf(ws: Work[]): number {
  const perSession = new Map<string, number>();
  for (const w of ws) if (kindOf(w.sport) === 'urheilu') perSession.set(`${w.day}|${w.sport}`, (perSession.get(`${w.day}|${w.sport}`) ?? 0) + w.minutes);
  return [...perSession.values()].reduce((a, m) => a + sessionPoints(m), 0);
}
/** Liikunnan ja luovan yhteispisteet (luovalla viikkokatto). */
export const workoutPoints = (ws: Work[]) => sportPointsOf(ws) + creativePointsOf(ws);

export function points(stepRows: { steps: number }[], ws: Work[]): number {
  return stepPointsOf(stepRows) + workoutPoints(ws);
}


/** Päivämäärä Helsingin ajassa muodossa YYYY-MM-DD. */
export function helsinkiDay(d = new Date()): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Helsinki' }).format(d);
}

export function isDay(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}

export const DAILY_GOAL = 10_000;
export const ACTIVE_DAY = 5_000;

/** Peräkkäisten hyvien päivien määrä. Tämä päivä ei katkaise putkea, vaikka se olisi vielä kesken. */
export function streak(days: { day: string; steps: number }[], today = helsinkiDay()): number {
  const active = new Set(days.filter((d) => d.steps >= ACTIVE_DAY).map((d) => d.day));
  let n = 0;
  const d = new Date(`${today}T12:00:00Z`);
  if (!active.has(today)) d.setUTCDate(d.getUTCDate() - 1);
  while (active.has(d.toISOString().slice(0, 10))) {
    n++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return n;
}

export function dayBefore(day: string): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Pisin hyvien päivien putki koko ajalta. */
export function bestStreak(days: { day: string; steps: number }[]): number {
  const act = days.filter((d) => d.steps >= ACTIVE_DAY).map((d) => d.day).sort();
  let best = 0, cur = 0, prev = '';
  for (const d of act) {
    cur = prev && dayBefore(d) === prev ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = d;
  }
  return best;
}

/** "nyt", "5 min sitten", "3 t sitten", "2 pv sitten" */
export function ago(iso: string | null, now = Date.now()): string {
  if (!iso) return 'ei vielä synkattu';
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (m < 2) return 'juuri nyt';
  if (m < 60) return `${m} min sitten`;
  if (m < 60 * 24) return `${Math.round(m / 60)} t sitten`;
  return `${Math.round(m / 1440)} pv sitten`;
}

export type Phase = 'night' | 'dawn' | 'day' | 'dusk';
/** Vuorokaudenaika Helsingin ajassa: puutarhan taivas muuttuu sen mukaan. */
export function phaseOf(d = new Date()): Phase {
  const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', hour: '2-digit', hour12: false }).format(d)) % 24;
  if (h >= 22 || h < 5) return 'night';
  if (h < 9) return 'dawn';
  if (h < 18) return 'day';
  return 'dusk';
}

/** Tie Espanjaan: matka Helsingistä Málagaan. Reitti noudattaa oikeita tiematkoja (noin 4 900 km), ja yksi askel on tarinassa 3,75 m (keijun taikakengät). */
export const JOURNEY_GOAL = 1_300_000;
export const STOPS = [
  { at: 0, emoji: '🇫🇮', name: 'Helsinki', from: 'Helsingistä', km: 0, party: '🚀 Matka alkaa', partyText: 'Lähtöviivalla kaikki jännittävät yhdessä' },
  { at: 44_000, emoji: '⚓', name: 'Turku', from: 'Turusta', km: 165, party: '🛥️', partyText: 'laivabaarin tiskillä lähtölaulut' },
  { at: 133_000, emoji: '🇸🇪', name: 'Tukholma', from: 'Tukholmasta', km: 500, party: '🛳️', partyText: 'laivabileet ja ABBA-karaoke' },
  { at: 258_000, emoji: '🦞', name: 'Göteborg', from: 'Göteborgista', km: 970, party: '🦞', partyText: 'äyriäisbuffet ja fika-tauko' },
  { at: 333_000, emoji: '🇩🇰', name: 'Kööpenhamina', from: 'Kööpenhaminasta', km: 1250, party: '🍻', partyText: 'Nyhavnin terassit auki, kippis', hello: '👋 Moikku Tiialle, joka on oikeasti Kööpenhaminassa!' },
  { at: 450_000, emoji: '🇩🇪', name: 'Berliini', from: 'Berliinistä', km: 1690, party: '🪩', partyText: 'teknoklubin ovi aukeaa, jono kiertää korttelin' },
  { at: 527_000, emoji: '🎸', name: 'Hampuri', from: 'Hampurista', km: 1980, party: '🎸', partyText: 'Reeperbahnin baarit ja livebändit' },
  { at: 653_000, emoji: '🇳🇱', name: 'Amsterdam', from: 'Amsterdamista', km: 2450, party: '🚲', partyText: 'kanavaristeily ja pyörällä baarista toiseen' },
  { at: 709_000, emoji: '🇧🇪', name: 'Bryssel', from: 'Brysselistä', km: 2660, party: '🍺', partyText: 'belgianoluet ja vohvelit' },
  { at: 789_000, emoji: '🇫🇷', name: 'Pariisi', from: 'Pariisista', km: 2960, party: '🥂', partyText: 'samppanjaa Eiffelin alla' },
  { at: 852_000, emoji: '🏰', name: 'Tours', from: 'Toursista', km: 3200, party: '🏰', partyText: 'linnaviinit ja piknik Loiren rannalla' },
  { at: 943_000, emoji: '🍷', name: 'Bordeaux', from: "Bordeaux'sta", km: 3540, party: '🍇', partyText: 'viinitilan pihabileet' },
  { at: 1_031_000, emoji: '🍢', name: 'San Sebastián', from: 'San Sebastiánista', km: 3870, party: '🍢', partyText: 'pintxo-kierros baarista baariin' },
  { at: 1_151_000, emoji: '🇪🇸', name: 'Madrid', from: 'Madridista', km: 4320, party: '💃', partyText: 'flamenco ja tapakset aamuyöhön' },
  { at: 1_265_000, emoji: '🕌', name: 'Granada', from: 'Granadasta', km: 4750, party: '🎶', partyText: 'tapakset ja flamenco luolabaarissa' },
  { at: 1_300_000, emoji: '☀️', name: 'Málaga', from: 'Málagasta', km: 4880, party: '🍹', partyText: 'rantabileet ja aurinko' },
] as readonly { at: number; emoji: string; name: string; km: number; from: string; party: string; partyText: string; hello?: string }[];

const NAMES_A = ['Kimalteleva', 'Sähköinen', 'Neonvaloinen', 'Aurinkoinen', 'Hulvaton', 'Samppanjainen', 'Hehkuva', 'Villi', 'Tanssiva', 'Kuuma'];
const NAMES_B = ['Diiva', 'Discokuningatar', 'Sangria', 'Tähti', 'Flamenco', 'Mimmi', 'Salamapallo', 'Karaokediiva', 'Bilekeiju', 'Tapasmimmi'];
export function fairyName(r1 = Math.random(), r2 = Math.random()): string {
  return `${NAMES_A[Math.floor(r1 * NAMES_A.length)]} ${NAMES_B[Math.floor(r2 * NAMES_B.length)]}`;
}

/** Viikon maanantai (Helsingin aikaa) annetulle päivälle. */
export function weekStart(day = helsinkiDay()): string {
  const d = new Date(`${day}T12:00:00Z`);
  const wd = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - wd);
  return d.toISOString().slice(0, 10);
}


/** Päivät, joille liikunnan voi kirjata: tänään ja enintään 7 päivää taaksepäin (ei ennen kisan alkua). Uusin ensin. */
/** Keiju on passiivinen, jos askeleita ei ole synkattu tähän päivämäärään mennessä kuluneen 4 päivän aikana (tai ei koskaan). */
export const INACTIVE_DAYS = 4;
export const LOG_BACK_DAYS = 7;
export function loggableDays(today = helsinkiDay()): string[] {
  const days: string[] = [];
  let d = today;
  for (let i = 0; i <= LOG_BACK_DAYS; i++) {
    if (d >= CONTEST_START) days.push(d);
    d = dayBefore(d);
  }
  return days;
}

export type Season = 'talvi' | 'sula' | 'kevat' | 'kukka';
/** Puutarhan vuodenaika kalenterin mukaan: helmikuu talvi, maalis-huhtikuu sulaminen, huhti-toukokuu kevät, toukokuun puolivälistä kukinta. */
export function seasonOf(day = helsinkiDay()): Season {
  const md = Number(day.slice(5, 7)) * 100 + Number(day.slice(8, 10));
  if (md >= 1101 || md < 307) return 'talvi';
  if (md < 411) return 'sula';
  if (md < 511) return 'kevat';
  return 'kukka';
}

/** Missä keiju on nyt: viimeisin ylitetty etappi ja seuraava. Matka päättyy Málagaan. */
export function stopOf(totalSteps: number) {
  const eff = Math.min(totalSteps, JOURNEY_GOAL);
  const here = [...STOPS].reverse().find((s) => s.at <= eff) ?? STOPS[0];
  const next = STOPS.find((s) => s.at > eff) ?? null;
  return { here, next, eff };
}
/** Tarinan kilometrit: yksi askel on 3,75 m. */
export const storyKm = (steps: number) => Math.round((steps * 3.75) / 1000);
