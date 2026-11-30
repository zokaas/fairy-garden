import Link from 'next/link';
import { loadGarden, loadRaw, loadWarmup, visibleBoard } from '@/lib/data';
import { warmupStats } from '@/lib/warmup';
import Warmup from '@/components/Warmup';
import { WARMUP_START, stopOf, STOPS, dayBefore, inContest, helsinkiDay, kindOf, GROWTH, UNLOCKS, fp, stepPoints, ago, phaseOf, type Phase } from '@/lib/garden';
import type { Fairy } from '@/lib/data';
import Journey from '@/components/Journey';
import { AutoSyncEnable } from '@/components/AutoSync';
import { forecast } from '@/lib/forecast';
import Ticker from '@/components/Ticker';
import Avatar from '@/components/Avatar';
import NameDice from '@/components/NameDice';
import { BADGES } from '@/lib/badges';
import { addManualSteps, join, pickFairy } from './actions';
import { MANUAL_STEPS_MAX } from '@/lib/manual';
import Countdown from '@/components/Countdown';
import { getContest } from '@/lib/contest';
import Passport from '@/components/Passport';
import Postcard from '@/components/Postcard';
import HaasteCard from '@/components/HaasteCard';
import Ring from '@/components/Ring';
import Celebrate from '@/components/Celebrate';
import SyncButton from '@/components/SyncButton';

export const dynamic = 'force-dynamic';

export default async function Home({ searchParams }: { searchParams: { ok?: string; virhe?: string; synkattu?: string; uusi?: string; d?: string; taso?: string; aika?: string; juhla?: string; tyhja?: string; kohde?: string; bileet?: string } }) {
  const [{ board: fullBoard, me: realMe }, raw, contest, warmRows] = await Promise.all([loadGarden(), loadRaw(), getContest(), loadWarmup()]);
  // Passiiviset (ei synkannut 4 päivään) piilotetaan listoista; oma rivi näkyy aina.
  const board = visibleBoard(fullBoard);
  const myRank = board.findIndex((b) => b.mine) + 1;
  const rawToday = realMe?.hasSteps ? raw : null;
  // Ylläpitäjän esikatselu: ?taso=0..5, ?aika=night|dawn|day|dusk, ?juhla=1, ?tyhja=1 (uuden käyttäjän näkymä)
  const admin = !!realMe?.isAdmin;
  let me: Fairy | null = admin && searchParams.tyhja ? { ...realMe!, hasSteps: false, today: 0, yesterday: 0, totalSteps: 0, pts: 0, stageIdx: 0, badges: [], streak: 0, workouts: 0, flowers: 0, avatarEmoji: null } : realMe;
  if (me && admin && searchParams.taso !== undefined) {
    const idx = Math.max(0, Math.min(5, Number(searchParams.taso) || 0));
    me = { ...me, stageIdx: idx, flowers: GROWTH[idx] + (idx > 0 ? 2 : 0), hasSteps: true };
  }
  const phase: Phase = admin && ['night', 'dawn', 'day', 'dusk'].includes(searchParams.aika ?? '') ? (searchParams.aika as Phase) : phaseOf();
  const errs: Record<string, string> = {
    nimi: 'Kirjoita keijun nimi.',
    olemassa: 'Tämä nimi on jo käytössä. Jos se on sinun, valitse se listasta.',
    eiloydy: 'Tällä nimellä ei löytynyt keijua.',
    tallennus: 'Jokin meni pieleen, yritä uudelleen.',
  };
  const errMsg = searchParams.virhe ? errs[searchParams.virhe] ?? errs.tallennus : null;
  const showNew = !!searchParams.uusi && searchParams.virhe !== 'olemassa' || searchParams.virhe === 'nimi';

  if (!me) {
    return (
      <>
        <style>{'.tabs,.pp-wrap,.profile-btn{display:none!important}'}</style>
        <Postcard name="Tervetuloa" href={null} avatar={{ avatarEmoji: '💃🏼', avatarBg: 'linear-gradient(135deg,#ff7849,#ff4d7d)', avatarPath: null }} stageIdx={2} totalSteps={0} phase={phase} dateLabel={`${Number(helsinkiDay().slice(8))}.${Number(helsinkiDay().slice(5, 7))}.`} />
        <h1>💯 Tie Espanjaan</h1>
        <p className="sub">Porukan reissukunto: kävele ja liiku Espanjaan asti!</p>
        <Countdown to={contest.end} />
        {errMsg && <p className="err">{errMsg}{searchParams.d && <><br /><small>{searchParams.d}</small></>}</p>}
        {fullBoard.length > 0 && !showNew && (
          <section className="card pick">
            <h2>Kuka sinä olet?</h2>
            <p className="muted">Napauta omaa nimeäsi, niin pääset sisään. Salasanaa ei tarvita.</p>
            <ul className="plain pick-list">
              {fullBoard.map((b) => (
                <li key={b.id}>
                  <form action={pickFairy}>
                    <input type="hidden" name="id" value={b.id} />
                    <button className="pick-btn"><Avatar a={b} size={36} stage={b.stageIdx} /><span>{b.name}</span><i aria-hidden>→</i></button>
                  </form>
                </li>
              ))}
            </ul>
            <p className="muted" style={{ textAlign: 'center', margin: '8px 0 0' }}><Link href="/?uusi=1">En ole listalla: uusi keiju →</Link></p>
          </section>
        )}
        {(fullBoard.length === 0 || showNew) && (
          <form action={join} className="card">
            <h2>Liity porukkaan</h2>
            <input id="nm" name="name" placeholder="Nimi" maxLength={30} required autoComplete="off" />
            <NameDice inputId="nm" />
            <p className="muted">Nimi näkyy muille. Voit vaihtaa sen ja kuvasi profiilissa.</p>
            <button className="btn">Liity</button>
            {fullBoard.length > 0 && <p className="muted" style={{ textAlign: 'center' }}><Link href="/">Olen jo listalla →</Link></p>}
          </form>
        )}
        <section className="card how">
          <h2>Näin se toimii</h2>
          <ol>
            <li><b>Liity</b> nimellä, joka näkyy kärkilistalla.</li>
            <li><b>Yhdistä askeleet</b> iPhonen Terveydestä (5 min, kerran).</li>
            <li><b>Kerää pisteitä</b> kävelemällä ja liikkumalla. Säännöt: <Link href="/ohje">Näin kisa toimii →</Link></li>
          </ol>
        </section>
      </>
    );
  }

  const stageIdx = me.stageIdx;
  const todo = [
    { done: me.hasSteps, label: 'Yhdistä askeleet', hint: 'Kerran, noin 5 min. Sen jälkeen askeleet tulevat itsestään.', href: '/shortcut' },
    { done: !!me.avatarEmoji, label: 'Valitse oma keiju', hint: 'Hahmo, väri tai oma kuva.', href: '/profiili' },
    { done: me.workouts > 0, label: 'Kirjaa ensimmäinen urheilu tai luova hetki', hint: '1 piste / 30 min.', href: '/kirjaa' },
  ];
  const doneCount = todo.filter((t) => t.done).length;
  const onboarding = doneCount < todo.length ? (
    <section className={`card ${me.hasSteps ? '' : 'setup'}`}>
      <h2>Näin pääset alkuun ({doneCount}/{todo.length})</h2>
      <ol className="onboard">
        {todo.map((t) => (
          <li key={t.label} className={t.done ? 'done' : ''}>
            <span className="ob-check">{t.done ? '✓' : ''}</span>
            <span className="ob-txt">{t.done ? <b>{t.label}</b> : <Link href={t.href}><b>{t.label}</b></Link>}<small>{t.hint}</small></span>
          </li>
        ))}
      </ol>
      {!me.hasSteps && <Link className="btn" href="/shortcut">Yhdistä askeleet nyt</Link>}
      <p className="muted">Pisteet ja säännöt: <Link href="/ohje">Näin kisa toimii →</Link></p>
    </section>
  ) : null;

  return (
    <>
      <AutoSyncEnable hasSteps={me.hasSteps} />
      {!contest.started && (
        <section className="card nudge">
          <h2>🌱 Kausi 2 alkaa {Number(contest.start.slice(8))}.{Number(contest.start.slice(5, 7))}.</h2>
          <p>Pisteet, leimat ja matka alkavat kerääntyä alkupäivästä. Siihen asti voit tutustua sovellukseen, valita avatarin ja varmistaa, että askelten synkka toimii.</p>
          <Countdown to={`${contest.start}T00:00:00+02:00`} label="päivää kauden alkuun" doneText="Kausi alkoi!" />
        </section>
      )}
      {Date.parse(`${helsinkiDay()}T12:00:00Z`) <= Date.parse(`${contest.start}T12:00:00Z`) + 21 * 86_400_000 && (
        <section className="card nudge"><p><b>🪩 Uusi kausi, uusi ilme!</b> Päivitä nimesi ja kuvasi profiilissa (uudet bilemimmi-hahmot).</p><Link className="btn ghost" href="/profiili">Päivitä profiili</Link></section>
      )}
      {contest.over && <Link className="btn" href="/loppu">🏆 Kisa on ohi: katso loppukatsaus</Link>}
      <Celebrate flowers={me.flowers} force={admin && !!searchParams.juhla} />
      <Postcard
        name={me.name}
        avatar={me}
        stageIdx={stageIdx}
        totalSteps={admin && searchParams.kohde ? (STOPS.find((x) => x.name === searchParams.kohde)?.at ?? me.totalSteps) : me.totalSteps}
        phase={phase}
        dateLabel={`${Number(helsinkiDay().slice(8))}.${Number(helsinkiDay().slice(5, 7))}.`}
        mates={admin && searchParams.kohde ? (searchParams.bileet ? board.filter((b) => !b.mine).slice(0, 3) : []) : contest.over ? [] : board.filter((b) => !b.mine && b.hasSteps && stopOf(b.totalSteps).here.name === stopOf(me.totalSteps).here.name && stopOf(me.totalSteps).here.at > 0)}
      />
      {!contest.started && me.hasSteps && (() => {
        const w = warmupStats(warmRows, helsinkiDay(), board.map((b) => b.id));
        return <Warmup fairies={board} per={w.per} groupTotal={w.groupTotal} days={w.days} start={WARMUP_START} seasonStart={contest.start} />;
      })()}
      {!me.hasSteps ? (
        onboarding
      ) : (() => {
        const dSteps = stepPoints(me.today);
        const dMins = me.minsPtsToday;
        return (
          <section className="card center">
            <Ring value={me.today} goal={me.goal.todayTarget} />
            <p className="todaypts"><b>Pisteet tänään: +{fp(dSteps + dMins)} p</b><span>askelista {fp(dSteps)} p · urheilusta ja luovasta {fp(dMins)} p</span></p>
            <div className="chips" style={{ justifyContent: 'center' }}>
              <span className="chip">Yhteensä {fp(me.pts)} p</span>
              <span className="chip">Sija {myRank} / {board.length}</span>
              {me.streak > 0 && <span className="chip">Putki {me.streak} pv</span>}
            </div>
            <p className="muted">{searchParams.synkattu ? '✓ Synkkaus tehty. ' : ''}Askeleet synkattu: <b>{ago(me.lastSync)}</b></p>
            <SyncButton site={process.env.NEXT_PUBLIC_SITE_URL ?? ''} />
            <p className="muted" style={{ margin: '4px 0 0' }}><Link href="/paivat">Päivät →</Link> · <Link href="/ohje">Näin kisa toimii →</Link></p>
          </section>
        );
      })()}

      {me.hasSteps && onboarding}

      {searchParams.ok && <p className="toast">{({ askeleet: 'Askeleet tallennettu ✏️', 'askeleet-pienempi': 'Päivällä on jo askelia, joten mitään ei muutettu.', 'askeleet-virhe': 'Tarkista askelmäärä.' } as Record<string, string>)[searchParams.ok] ?? ''}</p>}

      {me.yesterday === 0 && inContest(dayBefore(helsinkiDay())) && (() => {
        const y = dayBefore(helsinkiDay());
        const lbl = `${['su', 'ma', 'ti', 'ke', 'to', 'pe', 'la'][new Date(`${y}T12:00:00Z`).getUTCDay()]} ${Number(y.slice(8))}.${Number(y.slice(5, 7))}.`;
        return (
          <section className="card nudge">
            <p><b>Eilisen ({lbl}) askeleet puuttuvat.</b> Paljonko askelia kertyi? Katso luku Terveys-sovelluksesta.</p>
            <form action={addManualSteps} className="row" style={{ alignItems: 'stretch' }}>
              <input type="hidden" name="day" value={y} />
              <input type="hidden" name="back" value="etusivu" />
              <input name="steps" type="number" inputMode="numeric" min={1} max={MANUAL_STEPS_MAX} placeholder="eilisen askeleet" aria-label="Eilisen askeleet" required />
              <button className="btn">Tallenna</button>
            </form>
            <p className="muted">Merkitään ✏️ (käsin kirjattu). Tai paina <b>Synkkaa askeleet</b>, niin ne tulevat itsestään. Viimeksi synkattu: {ago(me.lastSync)}</p>
          </section>
        );
      })()}

      {me.hasSteps && rawToday && (() => {
        const t = helsinkiDay();
        const rows = board.map((b) => {
          const w = rawToday.workouts.filter((x) => x.fairy_id === b.id && x.day === t);
          const part = (kind: 'urheilu' | 'luova') => {
            const m = new Map<string, number>();
            for (const x of w) if (kindOf(x.sport) === kind) m.set(x.sport, (m.get(x.sport) ?? 0) + x.minutes);
            return [...m.entries()].map(([sp, min]) => `${sp} ${min} min`).join(', ');
          };
          return { b, sport: part('urheilu'), creative: part('luova') };
        }).sort((a, c) => c.b.today - a.b.today);
        return (
          <section className="card">
            <h2>Tänään kaikilla</h2>
            <ul className="plain todaylist">
              {rows.map(({ b, sport, creative }) => (
                <li key={b.id} className={b.mine ? 'me' : ''}>
                  <Link href={`/keiju/${b.id}`} className="tl-av" aria-label={`Avaa ${b.name}`}><Avatar a={b} size={32} stage={b.stageIdx} /></Link>
                  <span className="tl-n"><Link href={`/keiju/${b.id}`}><b>{b.name}{b.mine ? ' (sinä)' : ''}</b></Link>
                    {sport && <small>💪 {sport}</small>}
                    {creative && <small>🎨 {creative}</small>}
                    {!sport && !creative && <small className="muted">ei liikuntaa vielä</small>}
                  </span>
                  <span className="tl-s">{b.today.toLocaleString('fi-FI')}<small>{b.today >= b.goal.todayTarget ? ' 🛂' : ' 👟'}</small></span>
                </li>
              ))}
            </ul>
            <p className="muted" style={{ margin: '8px 0 0' }}><Link href="/paivat?nakyma=kaikki">Kaikkien tekemiset →</Link></p>
          </section>
        );
      })()}

      {me.haaste && <HaasteCard h={me.haaste} />}



      {me.hasSteps && <Journey steps={me.totalSteps} avatar={me} stageIdx={stageIdx} note={forecast(me.totalSteps, helsinkiDay(), new Date(contest.end).toLocaleDateString('sv-SE', { timeZone: 'Europe/Helsinki' }))?.text} />}

      <Passport stamps={me.flowers} todayDone={me.today >= me.goal.todayTarget} hasSteps={me.hasSteps} id={me.id} />
      <section className="card">
        <h2>Merkit {me.badges.length}/{BADGES.length}</h2>
        <div className="badges small">
          {BADGES.filter((b) => me.badges.includes(b.id)).map((b) => <span key={b.id} title={b.name}>{b.emoji}</span>)}
        </div>
        {me.badges.length === 0 && <p className="muted">Ensimmäinen merkki tulee ensimmäisistä askelista.</p>}
        <p className="muted"><Link href={`/keiju/${me.id}#merkit`}>Kaikki merkit →</Link></p>
      </section>
      {me.hasSteps && (
          <div style={{ marginTop: 12 }}>
            <Ticker items={[
        `Ryhmä tänään ${board.reduce((a, b) => a + b.today, 0).toLocaleString('fi-FI')} askelta`,
        me.haaste ? `Viikon haaste: ${me.haaste.title}` : '',
        board[0] ? `Johtaa ${board[0].name} ${fp(board[0].pts)} p` : '',
        board.some((b) => b.streak > 1) ? `Pisin putki ${Math.max(...board.map((b) => b.streak))} pv` : '',
        `${board.filter((b) => b.today >= b.goal.todayTarget).length} / ${board.length} on täyttänyt päivän tavoitteen`,
      ].filter(Boolean)} />

          </div>
      )}
      {admin && <p className="muted" style={{ textAlign: 'center' }}><Link href="/yllapito">Ylläpito ja esikatselut</Link></p>}
    </>
  );
}
