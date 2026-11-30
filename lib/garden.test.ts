import assert from 'node:assert/strict';
import { sportPoints, stepPointsOf, points, creativeCountedMins, workoutPoints, inContest, growthIdx, helsinkiDay, isDay, streak, bestStreak, dayBefore, ago, phaseOf, fairyName, weekStart } from './garden.ts';

assert.equal(points([{ steps: 12_345 }], [{ day: '2026-10-13', sport: 'Sali', minutes: 25 }]), 4.5); // 4 askelpistettä, alle 30 min = 0
assert.equal(points([{ steps: 12_345 }], [{ day: '2026-10-13', sport: 'Sali', minutes: 60 }]), 6); // 4 + 2
assert.equal(points([{ steps: 10_000 }], [{ day: '2026-10-13', sport: 'Sali', minutes: 90 }]), 6.5); // 4 + 2 (1. tunti) + 0,5 (2. tunnin ensimmäinen 30 min)
assert.equal(points([], [{ day: '2026-10-13', sport: 'Sali', minutes: 600 }]), 3); // urheilu yksinään antaa pisteitä, mutta enintään 3 p / laji / päivä
assert.equal(growthIdx(0), 0);
assert.equal(growthIdx(7), 0);
assert.equal(growthIdx(8), 1);
assert.equal(growthIdx(35), 2);
assert.equal(growthIdx(110), 5);
assert.equal(helsinkiDay(new Date('2026-11-28T22:30:00Z')), '2026-11-29');
assert.ok(isDay('2026-10-09'));
assert.ok(!isDay('9.10.2026'));
assert.equal(streak([{ day: '2026-10-08', steps: 6000 }, { day: '2026-10-07', steps: 9000 }, { day: '2026-10-05', steps: 9000 }], '2026-10-09'), 2);
assert.equal(streak([{ day: '2026-10-09', steps: 5000 }], '2026-10-09'), 1);
assert.equal(streak([], '2026-10-09'), 0);
assert.equal(dayBefore('2026-03-01'), '2026-02-28');
assert.equal(bestStreak([{ day: '2026-10-01', steps: 6000 }, { day: '2026-10-02', steps: 6000 }, { day: '2026-10-03', steps: 100 }, { day: '2026-10-04', steps: 6000 }]), 2);
assert.equal(ago(null), 'ei vielä synkattu');
assert.equal(ago('2026-10-09T10:00:00Z', Date.parse('2026-10-09T13:00:00Z')), '3 t sitten');
assert.equal(phaseOf(new Date('2026-10-09T12:00:00Z')), 'day');
assert.equal(phaseOf(new Date('2026-10-09T22:00:00Z')), 'night');
assert.ok(fairyName(0, 0).length <= 30);
assert.equal(weekStart('2026-10-14'), '2026-10-12');
assert.equal(weekStart('2026-10-18'), '2026-10-12');
assert.equal(weekStart('2026-10-12'), '2026-10-12');
import { series, weekdayAvg, sportStats, trend, route, routeText, weeklyMinutes, daysBetween, weeklySteps, dayRange, cumulative, movingAvg, stepBuckets, weekdayVsWeekend, weeklyTotals, bestOf, heatCells, pointsOverTime } from './stats.ts';
import { weekGoal, weeksDone, goalHistory, flowerDays, dayFlowers } from './weekly.ts';
import { parseDays } from './sync.ts';
import { syncWatch } from './watch.ts';
import { kindOf } from './garden.ts';
const rows = [{ day: '2026-10-12', steps: 8000 }, { day: '2026-10-13', steps: 4000 }, { day: '2026-10-05', steps: 6000 }, { day: '2026-10-12', steps: 2000 }];
assert.equal(series(rows, 3, '2026-10-14').map((x) => x.steps).join(), '10000,4000,0');
assert.equal(weekdayAvg(rows)[0], 8000);
assert.equal(sportStats([{ sport: 'Juoksu', minutes: 30 }, { sport: 'Sali', minutes: 60 }, { sport: 'Juoksu', minutes: 45 }])[0].sport, 'Juoksu');
assert.equal(trend(rows, '2026-10-14').pct, 133);
assert.equal(trend([{ day: '2026-10-14', steps: 5 }], '2026-10-14').pct, null);
assert.equal(trend([{ day: '2026-10-14', steps: 150 }, { day: '2026-10-05', steps: 100 }], '2026-10-14').pct, 50);
assert.equal(route(20).reached, null);
assert.equal(route(112.5).reached, 'Lahti');
assert.equal(route(112.5).next, 'Tampere');
assert.equal(route(112.5).pct, 10);
assert.equal(routeText(112.5), 'Lahti ✓ · seuraava Tampere, 68 km');
assert.equal(routeText(20), 'Helsinki · seuraava Porvoo, 30 km');
assert.equal(route(50000).next, null);
assert.equal(weeklyMinutes([{ day: '2026-10-13', minutes: 30 }, { day: '2026-10-01', minutes: 20 }], 3, '2026-10-12').map((x) => x.minutes).join(), '20,0,30');
assert.equal(daysBetween('2026-10-01', '2026-10-03'), 3);
assert.equal(weeklySteps([{ day: '2026-10-13', steps: 5 }, { day: '2026-10-01', steps: 7 }], 3, '2026-10-12').map((x) => x.steps).join(), '7,0,5');
assert.deepEqual(dayRange('2026-10-01', '2026-10-03'), ['2026-10-01', '2026-10-02', '2026-10-03']);
assert.deepEqual(cumulative([1, 2, 3]), [1, 3, 6]);
assert.deepEqual(movingAvg([2, 4, 6], 2), [2, 3, 5]);
assert.deepEqual(stepBuckets([0, 3000, 5000, 12000, 20000]), [1, 1, 1, 1]);
assert.deepEqual(weekdayVsWeekend([{ day: '2026-10-12', steps: 8000 }, { day: '2026-10-17', steps: 12000 }]), { weekday: 8000, weekend: 12000 });
assert.equal(bestOf(weeklyTotals([{ day: '2026-10-12', steps: 5 }, { day: '2026-10-14', steps: 7 }, { day: '2026-10-20', steps: 9 }]))!.value, 12);
const hc = heatCells([{ day: '2026-10-13', steps: 9 }], 2, '2026-10-14');
assert.equal(hc.length, 2); assert.equal(hc[1][1]!.steps, 9); assert.equal(hc[1][3], null);
assert.deepEqual(pointsOverTime([{ day: '2026-10-12', steps: 5000 }, { day: '2026-10-13', steps: 5000 }], [{ day: '2026-10-13', minutes: 30 }], ['2026-10-12', '2026-10-13']), [2, 5]);
assert.equal(kindOf('Piirtäminen'), 'luova');
assert.equal(kindOf('Sali'), 'urheilu');
const wg = weekGoal(
  [{ day: '2026-10-12', steps: 7500 }, { day: '2026-10-13', steps: 10500 }, { day: '2026-10-14', steps: 6000 }],
  [{ day: '2026-10-12', sport: 'Sali' }, { day: '2026-10-14', sport: 'Jooga' }, { day: '2026-10-13', sport: 'Lukeminen' }],
  '2026-10-14',
);
assert.equal(wg.sportDays, 2); assert.equal(wg.creativeDays, 1); assert.equal(wg.stepDaysOk, 2); assert.equal(wg.stepDaysElapsed, 3);
assert.equal(wg.creativeDone, true); assert.equal(wg.sportDone, false); assert.equal(wg.done, false);
assert.equal(wg.todayIsSport, true); assert.equal(wg.todayTarget, 7000);
// kokonainen täysi viikko: ma 5.10.–su 11.10.
const fullSteps = ['2026-10-05', '2026-10-06', '2026-10-07', '2026-10-08', '2026-10-09', '2026-10-10', '2026-10-11'].map((day, i) => ({ day, steps: i < 3 ? 7000 : 10000 }));
const fullWork = [{ day: '2026-10-05', sport: 'Sali' }, { day: '2026-10-06', sport: 'Tennis' }, { day: '2026-10-07', sport: 'Jooga' }, { day: '2026-10-08', sport: 'Piirtäminen' }];
assert.equal(weeksDone(fullSteps, fullWork, '2026-10-14'), 1);
// 6/7 päivää riittää: yksi askelpäivä voi jäädä alle
assert.equal(weeksDone(fullSteps.map((x, i) => (i === 6 ? { ...x, steps: 100 } : x)), fullWork, '2026-10-14'), 1);
assert.equal(weeksDone(fullSteps.map((x, i) => (i >= 5 ? { ...x, steps: 100 } : x)), fullWork, '2026-10-14'), 0);
assert.equal(weeksDone(fullSteps, fullWork.slice(0, 2), '2026-10-14'), 0);
assert.equal(weeksDone([], [], '2026-10-14'), 0);
assert.deepEqual(parseDays({ steps: 8234 }, '2026-10-14'), [{ day: '2026-10-14', steps: 8234 }]);
assert.deepEqual(parseDays({ lines: '2026-10-14=8 234,0\n2026-10-13: 7120\nroskaa\n2026-10-14=100' }, '2026-10-14'), [{ day: '2026-10-13', steps: 7120 }, { day: '2026-10-14', steps: 8234 }]);
assert.deepEqual(parseDays({ values: '7120\n8 234' }, '2026-10-14'), [{ day: '2026-10-13', steps: 7120 }, { day: '2026-10-14', steps: 8234 }]);
assert.deepEqual(parseDays({ values: '8234\n7120', newest: 'first' }, '2026-10-14'), [{ day: '2026-10-13', steps: 7120 }, { day: '2026-10-14', steps: 8234 }]);
assert.deepEqual(parseDays({ days: [{ day: '2026-10-12', steps: 5000 }, { day: '2026-10-15', steps: 1 }, { day: '2026-09-01', steps: 1 }, { day: '2026-10-11', steps: 999999 }] }, '2026-10-14'), [{ day: '2026-10-12', steps: 5000 }]);
assert.deepEqual(parseDays({}, '2026-10-14'), []);
assert.deepEqual(parseDays({ lines: '2026-10-14=8,234\n2026-10-13=12,345.6\n2026-10-12=8234,5' }, '2026-10-14').map((x) => x.steps), [8235, 12346, 8234]);
const mk = (id: string) => ({ id, name: id }) as never;
const w = syncWatch(
  [mk('a'), mk('b'), mk('c'), mk('d')],
  [
    { fairy_id: 'a', day: '2026-10-13', steps: 5 }, { fairy_id: 'a', day: '2026-10-12', steps: 5 }, { fairy_id: 'a', day: '2026-10-11', steps: 5 },
    { fairy_id: 'b', day: '2026-10-11', steps: 5 }, { fairy_id: 'b', day: '2026-10-13', steps: 5 },
    { fairy_id: 'c', day: '2026-10-05', steps: 5 },
  ],
  '2026-10-14',
);
assert.deepEqual(w.map((x) => `${x.fairy.id}:${x.level}:${x.missing.length}`), ['d:never:0', 'c:alert:3', 'b:warn:1', 'a:ok:0']);
assert.deepEqual(w.find((x) => x.fairy.id === 'b')!.missing, ['2026-10-12']);
assert.equal(goalHistory(fullSteps, fullWork, '2026-10-14').length, 2);
assert.equal(goalHistory(fullSteps, fullWork, '2026-10-14')[0].g.done, true);
assert.deepEqual(goalHistory([], [], '2026-10-14'), []);
assert.equal(flowerDays([{ day: '2026-10-12', steps: 7500 }, { day: '2026-10-13', steps: 9000 }, { day: '2026-10-14', steps: 10000 }], [{ day: '2026-10-12', sport: 'Sali' }, { day: '2026-10-13', sport: 'Lukeminen' }]), 2);
// luovalla viikkokatto 120 min; urheilu rajaton; uusi viikko nollaa
const cr = (day: string, minutes: number) => ({ day, sport: 'Lukeminen', minutes });
assert.equal(creativeCountedMins([cr('2026-10-12', 90), cr('2026-10-14', 90)]), 120);
assert.equal(creativeCountedMins([cr('2026-10-12', 100), cr('2026-10-19', 100)]), 200);
assert.equal(workoutPoints([cr('2026-10-12', 300), { day: '2026-10-13', sport: 'Sali', minutes: 300 }]), 4 + 3); // luova 4 p (katto), urheilu 3 p (katto)
assert.equal(inContest('2027-01-31'), false);
assert.equal(inContest('2027-02-01'), true);
assert.equal(sportPoints(45), 1.5);
assert.equal(sportPoints(14), 0);
assert.equal(sportPoints(15), 0.5);
assert.deepEqual(parseDays({ values: '100\n17 000', values2: '90\n8 800' }, '2026-10-14'), [{ day: '2026-10-13', steps: 100 }, { day: '2026-10-14', steps: 17000 }]);
assert.deepEqual(parseDays({ values: '0\n0', values2: '7000\n8800' }, '2026-10-14'), [{ day: '2026-10-13', steps: 7000 }, { day: '2026-10-14', steps: 8800 }]);
import { forecast } from './forecast.ts';
const f1 = forecast(40_000, '2027-02-08', '2027-05-31')!; // 5 000 / pv -> 190 pv -> ei ehdi perille ennen kisan loppua
assert.equal(f1.onTrack, false);
const f2 = forecast(150_000, '2027-02-08', '2027-05-31')!; // 18 750 / pv, perille 1 300 000: 62 pv -> 11.4.
assert.equal(f2.onTrack, true);
assert.equal(f2.finish, '2027-04-11');
assert.equal(forecast(80_000, '2027-02-08', '2027-05-31')!.onTrack, false); // 10 000 / pv -> 122 pv, kauden jälkeen
assert.equal(forecast(0, '2027-02-08', '2027-05-31'), null);
assert.equal(forecast(1_000_000, '2027-02-08', '2027-05-31')!.onTrack, true);
// askelpisteet lasketaan päivittäin: 2 400 + 2 400 = 0 p, 5 000 + 2 600 = 2 + 1 = 3 p
assert.equal(stepPointsOf([{ steps: 2_400 }, { steps: 2_400 }]), 0);
assert.equal(stepPointsOf([{ steps: 5_000 }, { steps: 2_600 }]), 3);
import { loggableDays } from './garden.ts';
assert.equal(loggableDays('2027-02-03').length, 3); // 3., 2., 1.2. (kausi alkaa 1.2.)
assert.equal(loggableDays('2027-02-03')[0], '2027-02-03');
assert.equal(loggableDays('2027-02-14').length, 8); // tänään + 7 päivää taaksepäin
assert.equal(loggableDays('2027-02-14')[7], '2027-02-07');
console.log('garden: ok');

assert.equal(dayFlowers(9999, 10000), 0);
assert.equal(dayFlowers(10000, 10000), 1);
assert.equal(dayFlowers(19999, 10000), 1);
assert.equal(dayFlowers(20000, 10000), 2);
assert.equal(dayFlowers(30000, 10000), 3);
assert.equal(dayFlowers(17000, 7000), 2);
assert.equal(flowerDays([{ day: '2026-10-12', steps: 30000 }], []), 3);

// Puhelimen oma päivä (aikavyöhyke): Portugalissa klo 01 Suomen aikaa puhelimen päivä on vielä edellinen.
assert.deepEqual(parseDays({ values: '7120\n8234', today: '2026-10-13' }, '2026-10-14'), [{ day: '2026-10-12', steps: 7120 }, { day: '2026-10-13', steps: 8234 }]);
assert.deepEqual(parseDays({ values: '7120\n8234', today: '2026-10-15' }, '2026-10-14'), [{ day: '2026-10-14', steps: 7120 }, { day: '2026-10-15', steps: 8234 }]);
assert.deepEqual(parseDays({ values: '7120\n8234', today: '2026-10-20' }, '2026-10-14'), [{ day: '2026-10-13', steps: 7120 }, { day: '2026-10-14', steps: 8234 }]);
assert.deepEqual(parseDays({ values: '8234', today: 'roskaa' }, '2026-10-14'), [{ day: '2026-10-14', steps: 8234 }]);
import { JOURNEY_GOAL, STOPS, stopOf } from './garden.ts';
assert.ok(!STOPS.some((x) => x.name === 'Pyreneiden portti'));
assert.equal(stopOf(5_000_000).here.name, 'Málaga');
assert.equal(stopOf(JOURNEY_GOAL - 1).here.name, 'Granada');
assert.equal(STOPS.length, 16);
assert.ok(STOPS.every((x, i) => i === 0 || x.at - STOPS[i - 1].at <= 130_000)); // ei yli ~20 päivän tyhjiä välejä
assert.equal(STOPS[STOPS.length - 1].name, 'Málaga');

import { HAASTEET, haasteFor, haasteWeeks, haastePoints, haasteProgress, haastePointsTotal } from './haaste.ts';
assert.equal(haasteWeeks().length, 17);
assert.equal(haasteWeeks()[0], '2027-02-01');
assert.equal(haasteWeeks().length, HAASTEET.length); // jokainen viikko saa oman haasteen, ei toistoa
assert.equal(new Set(haasteWeeks().map((w) => haasteFor(w)!.id)).size, 17);
assert.equal(haasteFor('2027-05-31'), null); // kauden viimeinen lyhyt viikko
assert.equal(haasteFor('2027-01-25'), null); // ennen kautta
assert.equal(haasteFor('2027-02-03')!.id, haasteFor('2027-02-01')!.id); // viikon sisällä sama
assert.equal(haasteFor('2027-02-01', { '2027-02-01': 'ulkona' })!.id, 'ulkona');
assert.equal(haastePoints(3, 3), 5);
assert.equal(haastePoints(2, 3), 3); // 5 * 2/3 = 3,33 -> 3
assert.equal(haastePoints(0, 3), 0);
assert.equal(haastePoints(10, 3), 5); // yli tavoitteen ei lisää
const ulk = HAASTEET.find((h) => h.id === 'ulkona')!;
const ulkP = haasteProgress(ulk, '2027-02-01', [], [{ day: '2027-02-02', sport: 'Juoksu', minutes: 30 }, { day: '2027-02-02', sport: 'Vaellus', minutes: 30 }, { day: '2027-02-04', sport: 'Hiihto', minutes: 60 }, { day: '2027-02-05', sport: 'Sali', minutes: 60 }]);
assert.equal(ulkP.value, 2); // ulkona 2 eri päivänä, sali ei laske
const uusi = HAASTEET.find((h) => h.id === 'uusi-laji')!;
assert.equal(haasteProgress(uusi, '2027-02-08', [], [{ day: '2027-02-01', sport: 'Sali', minutes: 30 }, { day: '2027-02-09', sport: 'Sali', minutes: 30 }, { day: '2027-02-10', sport: 'Uinti', minutes: 30 }]).value, 1); // uinti on uusi, sali ei
assert.equal(haastePointsTotal([], [], '2027-02-10'), 0);
import { arrivalDays, stopReports } from './arrivals.ts';
const ad = arrivalDays([{ day: '2027-02-02', steps: 100_000 }, { day: '2027-02-03', steps: 40_000 }, { day: '2027-02-04', steps: 200_000 }]);
assert.equal(ad['Tukholma'], '2027-02-03');
assert.equal(ad['Kööpenhamina'], '2027-02-04');
assert.equal(ad['Berliini'], undefined);
const mkF = (id: string, steps: number, arr: Record<string, string>) => ({ id, name: id, totalSteps: steps, arrivals: arr });
const rep = stopReports([mkF('a', 460_000, { Tukholma: '2027-02-10', Kööpenhamina: '2027-03-01', Berliini: '2027-03-20' }), mkF('b', 455_000, { Tukholma: '2027-02-12', Kööpenhamina: '2027-03-05', Berliini: '2027-03-25' }), mkF('c', 100_000, {})]);
assert.equal(rep.find((r) => r.stop.name === 'Berliini')!.first!.fairies[0].id, 'a');
assert.deepEqual(rep.find((r) => r.stop.name === 'Berliini')!.here.map((f) => f.id), ['a', 'b']);
assert.equal(rep.find((r) => r.stop.name === 'Tukholma')!.here.length, 0);
console.log('arrivals: ok');
import { heavySportDays } from './review.ts';
const hv = heavySportDays([
  { fairy_id: 'x', day: '2027-03-01', sport: 'Pyöräily', minutes: 120 },
  { fairy_id: 'x', day: '2027-03-01', sport: 'Uinti', minutes: 60 },
  { fairy_id: 'x', day: '2027-03-01', sport: 'Kiipeily', minutes: 120 },
  { fairy_id: 'y', day: '2027-03-01', sport: 'Kiipeily', minutes: 240 },
]);
assert.equal(hv.length, 1);
assert.equal(hv[0].fairyId, 'x');
assert.equal(hv[0].pts, 8);
console.log('review: ok');
import { warmupStats } from './warmup.ts';
import { inWarmup } from './garden.ts';
assert.ok(inWarmup('2026-11-30') && inWarmup('2027-01-31') && !inWarmup('2026-11-29') && !inWarmup('2027-02-01'));
const ws = warmupStats([
  { fairy_id: 'a', day: '2026-11-30', steps: 5000 }, { fairy_id: 'a', day: '2026-12-02', steps: 7000 }, { fairy_id: 'b', day: '2026-12-02', steps: 9000 }, { fairy_id: 'b', day: '2026-12-07', steps: 3000 },
], '2026-12-02', ['a', 'b']);
assert.deepEqual(ws.per.find((p) => p.id === 'a'), { id: 'a', total: 12000, today: 7000, week: 12000 });
assert.deepEqual(ws.per.find((p) => p.id === 'b'), { id: 'b', total: 9000, today: 9000, week: 9000 }); // 7.12. on tulevaisuutta
assert.equal(ws.groupTotal, 21000);
assert.equal(ws.days, 3);
console.log('warmup: ok');
