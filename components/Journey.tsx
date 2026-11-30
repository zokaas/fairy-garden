import { JOURNEY_GOAL, STOPS, stopOf, storyKm } from '@/lib/garden';
import { stopReports } from '@/lib/arrivals';
import Avatar, { type AvatarData } from './Avatar';

/** Reittikartta: kaaviokartta, jossa reitti kiertää kahdella rivillä (Helsingistä länteen ja takaisin itään Málagaan). Koordinaatit 320 x 210. */
const MAP: Record<string, [number, number]> = {
  Helsinki: [288, 52], Turku: [252, 80], Tukholma: [216, 52], 'Göteborg': [180, 80], 'Kööpenhamina': [144, 52], Berliini: [108, 80], Hampuri: [72, 52], Amsterdam: [36, 80], Bryssel: [36, 130], Pariisi: [72, 158], Tours: [108, 130], Bordeaux: [144, 158], 'San Sebastián': [180, 130], Madrid: [216, 158], Granada: [252, 130], 'Málaga': [288, 158],
};
const W = 320, H = 210;
const POINTS = STOPS.map((s) => MAP[s.name]);
const pct = (x: number, w = W) => `${(x / w) * 100}%`;
const pt = ([x, y]: [number, number]) => ({ left: pct(x), top: pct(y, H) });

/** Kuinka pitkälle keiju näkyy: enintään Málagaan asti. */
const effective = (steps: number) => Math.min(steps, JOURNEY_GOAL);
/** Sijainti kartalla etappien välillä askelten mukaan. */
function posAt(eff: number): [number, number] {
  const i = Math.max(0, STOPS.findIndex((s, k) => s.at <= eff && (k === STOPS.length - 1 || STOPS[k + 1].at > eff)));
  if (i >= STOPS.length - 1) return POINTS[STOPS.length - 1];
  const t = (eff - STOPS[i].at) / (STOPS[i + 1].at - STOPS[i].at);
  return [POINTS[i][0] + (POINTS[i + 1][0] - POINTS[i][0]) * t, POINTS[i][1] + (POINTS[i + 1][1] - POINTS[i][1]) * t];
}
const poly = (ps: [number, number][]) => ps.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
const donePath = (eff: number) => poly([...POINTS.filter((_, i) => STOPS[i].at <= eff), posAt(eff)]);

function MapBase({ eff, children }: { eff: number; children: React.ReactNode }) {
  return (
    <div className="rmap">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stopColor="#ff7849" /><stop offset="1" stopColor="#ff4d7d" /></linearGradient></defs>
        {[40, 80, 120, 160, 200].map((y) => <path key={y} d={`M0 ${y}H${W}`} className="rm-grid" />)}
        {[64, 128, 192, 256].map((x) => <path key={x} d={`M${x} 0V${H}`} className="rm-grid" />)}
        <path d={poly(POINTS)} className="rm-route" />
        <path d={donePath(eff)} className="rm-done" />
      </svg>
      <span className="rm-compass" aria-hidden="true">🧭</span>
      {children}
    </div>
  );
}

function Stamp({ s, on, party }: { s: (typeof STOPS)[number]; on: boolean; party?: boolean }) {
  return (
    <span className={`stop ${on ? 'on' : ''} ${party ? 'party' : ''}`} style={pt(MAP[s.name])} title={s.name}>
      {s.emoji}
      {party && <i className="pop" aria-hidden="true">{s.party}</i>}
      <em>{({ Kööpenhamina: 'Köpis', 'San Sebastián': 'S. Sebastián' } as Record<string, string>)[s.name] ?? s.name}</em>
    </span>
  );
}

/** Oma matka: kokonaisaskeleet kuljettavat keijun Helsingistä Málagaan. */
export default function Journey({ steps, avatar, stageIdx = 2, note }: { steps: number; avatar: AvatarData; stageIdx?: number; note?: string }) {
  const eff = effective(steps);
  const next = STOPS.find((s) => s.at > eff);
  const arrived = steps >= JOURNEY_GOAL;
  return (
    <section className="card journey">
      <h2>Oma matkasi Málagaan</h2>
      <MapBase eff={eff}>
        {STOPS.map((s) => <Stamp key={s.name} s={s} on={eff >= s.at} />)}
        <span className="walker" style={pt(posAt(eff))}><Avatar a={avatar} size={34} stage={stageIdx} /></span>
      </MapBase>
      <p className="muted">
        {arrived ? <>🏖️ Olet <b>perillä Málagassa</b>! Kukat, pisteet ja haasteet jatkuvat silti kauden loppuun asti.</>
          : next ? <>Seuraava etappi: {next.emoji} <b>{next.name}</b>, vielä {(next.at - eff).toLocaleString('fi-FI')} askelta ({Math.max(0, next.km - storyKm(eff)).toLocaleString('fi-FI')} km).</> : null}
      </p>
      {note && <p className="muted forecast">{note}</p>}
      <p className="muted">Ensimmäinen Málagaan ehtinyt saa Tienraivaaja-merkin. Matkaa on {JOURNEY_GOAL.toLocaleString('fi-FI')} askelta.</p>
    </section>
  );
}

type Walker = AvatarData & { id: string; name: string; totalSteps: number; stageIdx: number; mine: boolean; arrivals: Record<string, string> };
const dm = (d: string) => `${Number(d.slice(8))}.${Number(d.slice(5, 7))}.`;
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} ja ${names[names.length - 1]}` : names[0] ?? '');

/** Yhteinen matka: kaikki keijut samalla polulla kisan askelten mukaan. Portin ollessa kiinni kaikki pysähtyvät viimeistään portille. */
export function GroupJourney({ fairies }: { fairies: Walker[] }) {
  const sorted = [...fairies].sort((a, b) => b.totalSteps - a.totalSteps);
  const leader = sorted[0];
  const arrivedN = sorted.filter((f) => f.totalSteps >= JOURNEY_GOAL).length;
  const furthest = leader ? STOPS.filter((s) => effective(leader.totalSteps) >= s.at).pop() : null;
  const reports = stopReports(sorted);
  const parties = reports.filter((r) => r.here.length >= 2);
  return (
    <section className="card journey">
      <h2>Yhteinen matka Málagaan</h2>
      <MapBase eff={leader ? effective(leader.totalSteps) : 0}>
        {STOPS.map((s) => {
          const reached = sorted.some((f) => effective(f.totalSteps) >= s.at);
          const party = parties.some((r) => r.stop.name === s.name);
          return <Stamp key={s.name} s={s} on={reached} party={party} />;
        })}
        {/* Hahmot kokoontuvat yhteen siihen kaupunkiin, jossa ovat */}
        {STOPS.map((s) => {
          const here = sorted.filter((f) => stopOf(f.totalSteps).here.name === s.name && s.at > 0);
          if (here.length === 0) return null;
          const shown = [...here].sort((a, b) => Number(b.mine) - Number(a.mine)).slice(0, 4);
          const style = pt(MAP[s.name]);
          return (
            <span key={`c-${s.name}`} className={`crew ${here.length > 1 ? 'dance' : ''}`} style={style}>
              {shown.map((f, i) => (
                <a key={f.id} href={`/keiju/${f.id}`} className={`cm ${f.mine ? 'me' : ''}`} style={{ animationDelay: `${i * 0.18}s`, zIndex: shown.length - i }} title={`${f.name}: ${f.totalSteps.toLocaleString('fi-FI')} askelta`}>
                  <Avatar a={f} size={f.mine ? 30 : 26} stage={f.stageIdx} />
                </a>
              ))}
              {here.length > shown.length && <b className="cmore">+{here.length - shown.length}</b>}
            </span>
          );
        })}
      </MapBase>
      {leader && <p className="muted">Kärjessä <b>{leader.name}</b> ({leader.totalSteps.toLocaleString('fi-FI')} askelta){furthest ? <>, viimeisin etappi {furthest.emoji} {furthest.name}</> : null}.{arrivedN > 0 ? ` ${arrivedN} keijua on jo perillä Málagassa.` : ''}</p>}
      {parties.map((r) => (
        <p key={r.stop.name} className="party-line"><span className="pe">{r.stop.party}</span> <b>Bileet: {r.stop.name}!</b> {list(r.here.map((f) => f.name))} ovat samassa kaupungissa: {r.stop.partyText}.</p>
      ))}
      {reports.filter((r) => r.stop.hello && r.first).map((r) => <p key={`h-${r.stop.name}`} className="party-line">{r.stop.hello}</p>)}
      {reports.some((r) => r.first) && (
        <details className="stops-first">
          <summary>🥇 Ketkä ehtivät etapeille ensin</summary>
          <ul className="plain">
            {reports.filter((r) => r.first).map((r) => (
              <li key={r.stop.name}>{r.stop.emoji} <b>{r.stop.name}</b>: {list(r.first!.fairies.map((f) => f.name))} <span className="muted">({dm(r.first!.day)})</span></li>
            ))}
          </ul>
        </details>
      )}
      <ol className="plain trail-list">
        {sorted.map((f, i) => {
          const p = Math.min(100, Math.round((effective(f.totalSteps) / JOURNEY_GOAL) * 100));
          return (
            <li key={f.id} className={f.mine ? 'me' : ''}>
              <span className="tl-pos">{i + 1}.</span>
              <a href={`/keiju/${f.id}`}>{f.name}{f.mine ? ' (sinä)' : ''}</a>
              <span className="tl-bar" aria-hidden="true"><i style={{ width: `${p}%` }} /></span>
              <span className="tl-pct">{p} %</span>
            </li>
          );
        })}
      </ol>
      <p className="muted">Polun pituus {JOURNEY_GOAL.toLocaleString('fi-FI')} askelta. Napauta avataria tai nimeä nähdäksesi keijun profiilin.</p>
    </section>
  );
}
