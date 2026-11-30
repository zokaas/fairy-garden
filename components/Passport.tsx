import Link from 'next/link';
import { UNLOCKS } from '@/lib/garden';

const ICONS = ['✈️', '🥂', '🌴', '🚲', '🍷', '🗼', '🎧', '🚢', '🍹', '🪩', '☀️', '🧳'];
const COLORS = ['#e8501c', '#d6285a', '#2f6fdb', '#d99a00', '#0e9f6e'];

/** Passi: jokainen päivän tavoite täyttää passiin yhden leiman, ja leimamäärä avaa matkamuistoja. */
export default function Passport({ stamps, todayDone, hasSteps, id }: { stamps: number; todayDone: boolean; hasSteps: boolean; id: string }) {
  const next = UNLOCKS.find((u) => stamps < u.at) ?? null;
  const slots = Math.min(60, Math.max(next ? next.at : stamps, 12));
  const filled = Math.min(stamps, slots);
  const got = UNLOCKS.filter((u) => stamps >= u.at);
  return (
    <section className="card passport">
      <h2>🛂 Passi</h2>
      <div className="pp-grid" role="img" aria-label={`${stamps} leimaa passissa`}>
        {Array.from({ length: slots }, (_, i) => (
          <span key={i} className={`pp-slot ${i < filled ? 'on' : ''}`} style={i < filled ? { color: COLORS[i % COLORS.length], transform: `rotate(${((i * 7) % 11) - 5}deg)` } : undefined}>{i < filled ? ICONS[(i * 5) % ICONS.length] : ''}</span>
        ))}
      </div>
      {stamps > slots && <p className="muted" style={{ margin: '6px 0 0' }}>+ {stamps - slots} leimaa lisää</p>}
      <p className="pp-sum">
        {hasSteps ? <><b>{stamps}</b> {stamps === 1 ? 'leima' : 'leimaa'} passissa{todayDone && <> · tämän päivän leima on paikallaan ✓</>}</> : 'Jokainen päivä, jolloin saavutat askeltavoitteen, tuo passiisi leiman.'}
      </p>
      {got.length > 0 && <p className="pp-souv">{got.map((u) => <span key={u.at} title={u.text}>{u.text.split(' ').pop()}</span>)}</p>}
      {next && <p className="muted" style={{ textAlign: 'center', margin: '2px 0 0' }}><Link href={`/keiju/${id}#palkinnot`}>Seuraava matkamuisto: {next.text} ({next.at - stamps} leiman päästä) →</Link></p>}
    </section>
  );
}
