import Avatar, { type AvatarData } from './Avatar';
import type { WarmFairy } from '@/lib/warmup';

type F = AvatarData & { id: string; name: string; mine: boolean; stageIdx: number };
const fi = (n: number) => Math.round(n).toLocaleString('fi-FI');
const dm = (d: string) => `${Number(d.slice(8))}.${Number(d.slice(5, 7))}.`;

function Compare({ title, fairies, per, key2 }: { title: string; fairies: F[]; per: WarmFairy[]; key2: 'today' | 'week' }) {
  const rows = fairies.map((f) => ({ f, v: per.find((p) => p.id === f.id)?.[key2] ?? 0 })).sort((a, b) => b.v - a.v);
  const max = Math.max(1, ...rows.map((r) => r.v));
  const avg = rows.length ? rows.reduce((a, r) => a + r.v, 0) / rows.length : 0;
  return (
    <div className="wu-cmp">
      <h3>{title} <small className="muted">· keskiarvo {fi(avg)}</small></h3>
      <ul className="plain">
        {rows.map(({ f, v }) => (
          <li key={f.id} className={f.mine ? 'me' : ''}>
            <Avatar a={f} size={26} stage={f.stageIdx} />
            <span className="wu-n">{f.name}{f.mine ? ' (sinä)' : ''}</span>
            <span className="wu-bar" aria-hidden="true"><i style={{ width: `${(v / max) * 100}%` }} /></span>
            <b>{fi(v)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Lämmittely ennen kautta: omat ja muiden askeleet samana päivänä ja viikolla. Ei vaikuta kisaan. */
export default function Warmup({ fairies, per, groupTotal, days, start, seasonStart }: { fairies: F[]; per: WarmFairy[]; groupTotal: number; days: number; start: string; seasonStart: string }) {
  const me = per.find((p) => fairies.find((f) => f.id === p.id)?.mine);
  return (
    <section className="card warmup">
      <h2>🔥 Lämmittely</h2>
      <p className="muted">Askeleita seurataan {dm(start)} alkaen, ja niitä voi verrata muihin. Lämmittely ei vaikuta pisteisiin eikä reittiin: kisa alkaa nollasta {dm(seasonStart)} 🏁</p>
      <div className="tiles">
        <div><b>{fi(me?.total ?? 0)}</b><span>omat askeleet</span></div>
        <div><b>{fi((me?.total ?? 0) / days)}</b><span>keskiarvo / pv</span></div>
        <div><b>{fi(groupTotal)}</b><span>porukka yhteensä</span></div>
      </div>
      <Compare title="Tänään" fairies={fairies} per={per} key2="today" />
      <Compare title="Tällä viikolla" fairies={fairies} per={per} key2="week" />
    </section>
  );
}
