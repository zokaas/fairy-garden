import { JOURNEY_GATE, JOURNEY_GOAL, STOPS, stopOf, storyKm } from '@/lib/garden';
import { stopReports } from '@/lib/arrivals';
import Avatar, { type AvatarData } from './Avatar';

/** Reittikartta: kaaviokartta, jossa reitti kiertää kahdella rivillä (Helsingistä länteen ja takaisin etelään Málagaan). Koordinaatit 320 x 210. */
const MAP: Record<string, [number, number]> = {
  Helsinki: [288, 58], Tukholma: [232, 78], Kööpenhamina: [174, 58], Berliini: [116, 78], Amsterdam: [58, 58],
  Pariisi: [34, 128], Bordeaux: [96, 150], 'Pyreneiden portti': [160, 130], Madrid: [224, 152], Málaga: [286, 132],
};
const W = 320, H = 210;
const POINTS = STOPS.map((s) => MAP[s.name]);
const pct = (x: number, w = W) => `${(x / w) * 100}%`;
const pt = ([x, y]: [number, number]) => ({ left: pct(x), top: pct(y, H) });

/** Kuinka pitkälle keiju näkyy: portin ollessa kiinni enintään portille asti, portin auettua perillä. */
const effective = (steps: number, gateOpen: boolean) => (gateOpen ? JOURNEY_GOAL : Math.min(steps, JOURNEY_GATE));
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

function Stamp({ s, on, gateOpen, party }: { s: (typeof STOPS)[number]; on: boolean; gateOpen: boolean; party?: boolean }) {
  const gate = s.at === JOURNEY_GATE;
  return (
    <span className={`stop ${on ? 'on' : ''} ${party ? 'party' : ''} ${gate ? (gateOpen ? 'gate open' : 'gate') : ''}`} style={pt(MAP[s.name])} title={s.name}>
      {gate ? (gateOpen ? '✨' : '🔒') : s.emoji}
      {party && <i className="pop" aria-hidden="true">{s.party}</i>}
      <em>{s.name.split(' ')[0]}</em>
    </span>
  );
}

/** Oma matka: kokonaisaskeleet kuljettavat keijun Helsingistä Málagaan. */
export default function Journey({ steps, avatar, stageIdx = 2, note, gateOpen = false, gateDate }: { steps: number; avatar: AvatarData; stageIdx?: number; note?: string; gateOpen?: boolean; gateDate?: string }) {
  const eff = effective(steps, gateOpen);
  const next = STOPS.find((s) => s.at > eff);
  const atGate = !gateOpen && steps >= JOURNEY_GATE;
  const [gx, gy] = POINTS[STOPS.findIndex((s) => s.at === JOURNEY_GATE)];
  const walkerStyle = { ...pt(posAt(eff)), ...(gateOpen ? { '--fx': pct(gx), '--fy': pct(gy, H) } : {}) } as React.CSSProperties;
  return (
    <section className="card journey">
      <h2>Oma matkasi Málagaan</h2>
      <MapBase eff={eff}>
        {STOPS.map((s) => <Stamp key={s.name} s={s} on={eff >= s.at} gateOpen={gateOpen} />)}
        <span className={`walker ${gateOpen ? 'arriving' : ''}`} style={walkerStyle}><Avatar a={avatar} size={34} stage={stageIdx} /></span>
      </MapBase>
      <p className="muted">
        {gateOpen ? <>🥂 Portti aukesi, ja saavuit yhdessä muiden kanssa Málagaan. Kukaan ei jäänyt taakse.</>
          : atGate ? <>🚪 Olet <b>Pyreneiden portilla</b>. Portti aukeaa {gateDate ?? 'kisan päättyessä'}, ja silloin kaikki saapuvat yhdessä Málagaan. Odotellessa kukat ja pisteet kasvavat edelleen.</>
          : next ? <>Seuraava etappi: {next.emoji} <b>{next.name}</b>, vielä {(next.at - eff).toLocaleString('fi-FI')} askelta ({Math.max(0, next.km - storyKm(eff)).toLocaleString('fi-FI')} km).</> : null}
      </p>
      {note && <p className="muted forecast">{note}</p>}
      <p className="muted">🚪 Polku päättyy Pyreneiden porttiin, joka aukeaa kisan päättyessä. Silloin kaikki keijut kulkevat viimeisen osuuden yhdessä Málagaan.</p>
    </section>
  );
}

type Walker = AvatarData & { id: string; name: string; totalSteps: number; stageIdx: number; mine: boolean; arrivals: Record<string, string> };
const dm = (d: string) => `${Number(d.slice(8))}.${Number(d.slice(5, 7))}.`;
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} ja ${names[names.length - 1]}` : names[0] ?? '');

/** Yhteinen matka: kaikki keijut samalla polulla kisan askelten mukaan. Portin ollessa kiinni kaikki pysähtyvät viimeistään portille. */
export function GroupJourney({ fairies, gateOpen = false, gateDate }: { fairies: Walker[]; gateOpen?: boolean; gateDate?: string }) {
  const sorted = [...fairies].sort((a, b) => b.totalSteps - a.totalSteps);
  const leader = sorted[0];
  const atGate = sorted.filter((f) => f.totalSteps >= JOURNEY_GATE).length;
  const furthest = leader ? STOPS.filter((s) => effective(leader.totalSteps, gateOpen) >= s.at).pop() : null;
  const [gx, gy] = POINTS[STOPS.findIndex((s2) => s2.at === JOURNEY_GATE)];
  const reports = stopReports(sorted);
  const parties = gateOpen ? [] : reports.filter((r) => r.here.length >= 2);
  return (
    <section className="card journey">
      <h2>Yhteinen matka Málagaan</h2>
      <MapBase eff={leader ? effective(leader.totalSteps, gateOpen) : 0}>
        {STOPS.map((s) => {
          const reached = gateOpen || sorted.some((f) => effective(f.totalSteps, false) >= s.at);
          const party = parties.some((r) => r.stop.name === s.name);
          return <Stamp key={s.name} s={s} on={reached} gateOpen={gateOpen} party={party} />;
        })}
        {/* Hahmot kokoontuvat yhteen siihen kaupunkiin, jossa ovat */}
        {STOPS.map((s) => {
          const here = gateOpen ? (s.at === JOURNEY_GOAL ? sorted : []) : sorted.filter((f) => stopOf(f.totalSteps).here.name === s.name && s.at > 0);
          if (here.length === 0) return null;
          const shown = [...here].sort((a, b) => Number(b.mine) - Number(a.mine)).slice(0, 4);
          const style = { ...pt(MAP[s.name]), ...(gateOpen ? { '--fx': pct(gx), '--fy': pct(gy, H) } : {}) } as React.CSSProperties;
          return (
            <span key={`c-${s.name}`} className={`crew ${here.length > 1 ? 'dance' : ''} ${gateOpen ? 'arriving' : ''}`} style={style}>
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
      {gateOpen
        ? <p className="muted">🥂 Portti aukesi ja kaikki {sorted.length} keijua saapuivat yhdessä Málagaan.</p>
        : leader && <p className="muted">Kärjessä <b>{leader.name}</b> ({leader.totalSteps.toLocaleString('fi-FI')} askelta){furthest ? <>, viimeisin etappi {furthest.emoji} {furthest.name}</> : null}.{atGate > 0 ? ` ${atGate} keijua odottaa jo portilla.` : ''} Portti aukeaa {gateDate ?? 'kisan päättyessä'}, ja silloin kaikki saapuvat yhdessä.</p>}
      {parties.map((r) => (
        <p key={r.stop.name} className="party-line"><span className="pe">{r.stop.party}</span> <b>Bileet: {r.stop.name}!</b> {list(r.here.map((f) => f.name))} ovat samassa kaupungissa: {r.stop.partyText}.</p>
      ))}
      {gateOpen && <p className="party-line"><span className="pe">🍹</span> <b>Bileet: Málaga!</b> Kaikki ovat perillä: rantabileet ja aurinko.</p>}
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
          const p = Math.min(100, Math.round((effective(f.totalSteps, gateOpen) / JOURNEY_GOAL) * 100));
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
