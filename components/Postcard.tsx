import Link from 'next/link';
import { JOURNEY_GOAL, stopOf, storyKm, type Phase } from '@/lib/garden';
import Avatar, { type AvatarData } from './Avatar';

/** Jokaisella etapilla oma taivas, maisema (päivällä) ja maamerkki. Illalla sama kortti syttyy bileklubiksi. */
const SCENES: Record<string, { sky: [string, string]; hills: [string, string, string]; land: string; club?: boolean }> = {
  Helsinki: { sky: ['#bfe3f5', '#fde9d2'], hills: ['#9fc7d9', '#7fb0c4', '#5f97ae'], land: '⛪' },
  Tukholma: { sky: ['#a8d8f0', '#ffe3c2'], hills: ['#8fc0d8', '#6ea8c4', '#4f8fae'], land: '🛳️' },
  Kööpenhamina: { sky: ['#b6e0f2', '#ffe0c0'], hills: ['#a5cfd9', '#7fb8c4', '#5da0ae'], land: '🧜‍♀️' },
  Berliini: { sky: ['#c9c6f2', '#ffd9c2'], hills: ['#b2a8dd', '#9488c9', '#766ab3'], land: '🎧', club: true },
  Amsterdam: { sky: ['#ffd1dc', '#fff0c8'], hills: ['#f2b8c4', '#e99bab', '#dd7d92'], land: '🌷' },
  Pariisi: { sky: ['#ffc4d6', '#ffe9c4'], hills: ['#f0a8be', '#e58aa6', '#d86c8e'], land: '🗼' },
  Bordeaux: { sky: ['#f4b6c0', '#ffe2b8'], hills: ['#c97a8c', '#b05f75', '#954560'], land: '🍷' },
  Turku: { sky: ['#b9e3f5', '#ffe6cc'], hills: ['#9fc7d9', '#7fb0c4', '#5f97ae'], land: '⚓' },
  Göteborg: { sky: ['#a9d9ee', '#ffe9cf'], hills: ['#8fc0d0', '#6aa6b8', '#4a8ea3'], land: '🦞' },
  Hampuri: { sky: ['#c3bfe8', '#ffd9c2'], hills: ['#a79fd2', '#8a82bd', '#6d65a6'], land: '🎸', club: true },
  Bryssel: { sky: ['#ffd9a8', '#fff0c8'], hills: ['#e8b66b', '#d99c4a', '#c58332'], land: '🍺' },
  Tours: { sky: ['#bfe3d8', '#fff1c8'], hills: ['#9fd0b4', '#7fbf9a', '#5fae80'], land: '🏰' },
  'San Sebastián': { sky: ['#ffbfa0', '#ffe9b0'], hills: ['#f0a07a', '#e0845e', '#cb6a46'], land: '🍢' },
  Granada: { sky: ['#ff9f7a', '#ffd98a'], hills: ['#e8a066', '#d6844a', '#c06a35'], land: '🕌' },
  Madrid: { sky: ['#ffb27a', '#ffe08a'], hills: ['#e8955b', '#d97a43', '#c4602f'], land: '💃' },
  Málaga: { sky: ['#ff9d6a', '#ffd86b'], hills: ['#ffb36b', '#f58a54', '#e86a3e'], land: '🌴' },
};

const GLITTER = Array.from({ length: 16 }, (_, i) => ({ x: (i * 37 + 11) % 96 + 2, y: (i * 53 + 7) % 60 + 4, d: (i % 7) * 0.45, s: 5 + (i % 3) * 3 }));

export default function Postcard({ name, avatar, stageIdx, totalSteps, phase = 'day', dateLabel, mates = [], href = '/profiili' }: {
  name: string; avatar: AvatarData; stageIdx: number; totalSteps: number; phase?: Phase; dateLabel: string; mates?: (AvatarData & { id: string; name: string; stageIdx: number })[]; href?: string | null;
}) {
  const { here, next, eff } = stopOf(totalSteps);
  const sc = SCENES[here.name] ?? SCENES.Helsinki;
  // Kohde päättää ilmeen: bileklubi syttyy, kun kaveri on samassa kaupungissa, yöllä ja Berliinissä aina. Muuten lomapostikortti.
  const party = mates.length > 0;
  const partyWith = mates.map((m) => m.name);
  const club = party || !!sc.club || phase === 'night';
  const kmDone = storyKm(eff);
  const kmLeft = storyKm(JOURNEY_GOAL) - kmDone;
  return (
    <section className={`pc ${club ? 'club' : 'sun'} ${phase}`} aria-label={`Terveisiä ${here.from}`}>
      <div className="pc-frame">
        <div className="pc-pic">
          <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="pcsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sc.sky[0]} /><stop offset="1" stopColor={sc.sky[1]} /></linearGradient>
              <linearGradient id="pcclub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d0620" /><stop offset=".6" stopColor="#35104f" /><stop offset="1" stopColor="#7a1c63" /></linearGradient>
              <radialGradient id="pcsun"><stop offset="0" stopColor="#fff6c8" stopOpacity=".95" /><stop offset="1" stopColor="#fff6c8" stopOpacity="0" /></radialGradient>
              <radialGradient id="pcball" cx=".35" cy=".3"><stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#c9b8e8" /><stop offset="1" stopColor="#6a4f9a" /></radialGradient>
            </defs>
            {club ? (
              <>
                <rect width="400" height="200" fill="url(#pcclub)" />
                {/* laserit */}
                <g className="lasers" style={{ mixBlendMode: 'screen' }}>
                  <polygon points="200,18 40,200 90,200" fill="#ff3d9a" opacity=".32" />
                  <polygon points="200,18 150,200 215,200" fill="#34e0ff" opacity=".26" />
                  <polygon points="200,18 300,200 360,200" fill="#ffc93c" opacity=".3" />
                </g>
                {/* lattia ja neonruudukko */}
                <path d="M0 150H400V200H0Z" fill="#1b0836" />
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M${200 + (i - 4) * 14} 150L${200 + (i - 4) * 70} 200`} stroke="#ff4dd2" strokeOpacity=".55" strokeWidth=".8" />)}
                {[158, 168, 182, 200].map((y) => <path key={y} d={`M0 ${y}H400`} stroke="#34e0ff" strokeOpacity=".45" strokeWidth=".8" />)}
                {/* diskopallo */}
                <path d="M200 0V26" stroke="#c9b8e8" strokeWidth="1.4" />
                <g className="ball"><circle cx="200" cy="40" r="16" fill="url(#pcball)" />
                  {[-8, 0, 8].map((o) => <path key={o} d={`M${184} ${40 + o}H${216}`} stroke="#ffffff55" strokeWidth=".7" />)}
                  {[-8, 0, 8].map((o) => <path key={o} d={`M${200 + o} 24V56`} stroke="#ffffff55" strokeWidth=".7" />)}
                </g>
              </>
            ) : (
              <>
                <rect width="400" height="200" fill="url(#pcsky)" />
                <circle cx="236" cy="62" r="62" fill="url(#pcsun)" />
                <circle cx="236" cy="62" r="19" fill="#ffe27a" />
                <path d="M0 128C70 112 130 130 210 118S340 108 400 124V200H0Z" fill={sc.hills[0]} />
                <path d="M0 150C90 130 170 156 250 142S360 136 400 146V200H0Z" fill={sc.hills[1]} />
                <path d="M0 176C100 160 200 184 300 170S380 168 400 172V200H0Z" fill={sc.hills[2]} />
              </>
            )}
          </svg>
          <span className="pc-land" aria-hidden="true">{sc.land}</span>
          {GLITTER.map((g, i) => <i key={i} className="pc-gl" style={{ left: `${g.x}%`, top: `${g.y}%`, width: g.s, height: g.s, animationDelay: `${g.d}s` }} />)}
          {href ? <Link href={href} className="pc-name">{name}<span aria-hidden> ✎</span></Link> : <span className="pc-name">{name}</span>}
          <div className="pc-stamp" aria-hidden="true"><span>{here.emoji}</span><small>💯</small></div>
          <div className="pc-mark" aria-hidden="true"><b>{dateLabel}</b><span>{here.name.split(' ')[0]}</span></div>
          {party && <div className="pc-crew">{mates.slice(0, 4).map((m, i) => <Link key={m.id} href={`/keiju/${m.id}`} style={{ animationDelay: `${(i + 1) * 0.2}s` }}><Avatar a={m} size={50} stage={m.stageIdx} /></Link>)}</div>}
          <div className="pc-av"><Avatar a={avatar} size={76} stage={stageIdx} /></div>
        </div>
        <div className="pc-cap">
          <p className="pc-hello">{club ? <span className="neon">{here.name.toUpperCase()}</span> : <>Terveisiä {here.from}!</>}</p>
          <p className="pc-km">{club ? (party ? `${here.party} Bileet yhdessä: ${partyWith.join(', ')}. ${here.partyText}` : `${here.party} ${here.partyText}`) : `${here.party.length > 3 ? '' : here.party + ' '}${kmDone.toLocaleString('fi-FI')} km takana, Málagaan ${kmLeft.toLocaleString('fi-FI')} km`}</p>
        </div>
      </div>
      {next && <p className="pc-next">Seuraava etappi {next.emoji} <b>{next.name}</b> · {(next.at - eff).toLocaleString('fi-FI')} askelta</p>}
    </section>
  );
}
