import Link from 'next/link';
import type { HaasteView } from '@/lib/data';
import { HAASTE_MAX_PTS } from '@/lib/haaste';

/** Viikon haaste: otsikko, edistyminen ja suhteellinen palkinto (enintään 5 p). */
export default function HaasteCard({ h, compact = false }: { h: HaasteView; compact?: boolean }) {
  const pct = Math.min(100, Math.round((h.value / h.target) * 100));
  const done = h.value >= h.target;
  return (
    <section className={`card haaste ${done ? 'quests all' : ''}`}>
      <h2>{h.emoji} Viikon haaste <small className="muted">(ma–su)</small></h2>
      <p style={{ margin: '0 0 8px' }}><b>{h.title}</b>. {h.text}</p>
      <div className="bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
      <p className="muted" style={{ margin: '6px 0 0' }}>
        <b>{h.value.toLocaleString('fi-FI')} / {h.target.toLocaleString('fi-FI')}</b> {h.unit} · palkinto <b>{String(h.pts).replace('.', ',')} / {HAASTE_MAX_PTS} p</b>{done ? ' ✓ Haaste suoritettu!' : ''}
      </p>
      {!compact && <p className="muted" style={{ margin: '4px 0 0' }}>Palkinto kertyy suhteessa: osa haasteesta tuo osan pisteistä. Uusi haaste alkaa maanantaina. <Link href="/ohje">Näin kisa toimii →</Link></p>}
    </section>
  );
}
