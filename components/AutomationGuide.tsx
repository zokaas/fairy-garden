'use client';
import { useEffect, useState } from 'react';

const STEPS = [
  { t: 'Avaa Komennot ja valitse Automaatio', d: 'Napauta alla olevaa nappia. Valitse Komennot-sovelluksen alareunasta Automaatio ja paina +.', ic: '📲' },
  { t: 'Vuorokaudenaika: 21:00, päivittäin', d: 'Valitse Vuorokaudenaika, aseta aika 21:00 ja toisto Päivittäin. Paina Seuraava.', ic: '🕘' },
  { t: 'Suorita komento: Fairy Garden', d: 'Valitse Suorita komento ja sitten Fairy Garden. Paina Seuraava.', ic: '🧚' },
  { t: 'Suorita heti ja Valmis', d: 'Valitse Suorita heti (ei “Kysy ennen suorittamista”) ja paina Valmis.', ic: '✅' },
];
const KEY = 'fg_auto_steps';

/** Automaation lisäys askel kerrallaan. iOS ei salli automaation asennusta linkistä, joten tehdään nopeasti käsin: nappi avaa Komennot ja askeleet kuitataan. */
export default function AutomationGuide() {
  const [done, setDone] = useState<boolean[]>([false, false, false, false]);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (Array.isArray(v) && v.length === STEPS.length) setDone(v.map(Boolean));
    } catch {}
  }, []);
  const toggle = (i: number) => {
    const n = done.map((d, k) => (k === i ? !d : d));
    setDone(n);
    try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {}
  };
  const count = done.filter(Boolean).length;
  const all = count === STEPS.length;
  return (
    <details className="card nudge optional">
      <summary><b>🤖 Valinnainen: synkkaa myös ilman sovelluksen avausta</b>{all && ' ✓'}</summary>
      <p className="muted" style={{ marginTop: 10 }}>{all ? 'Valmis! iPhone synkkaa nyt itse joka ilta.' : `Ei pakollinen: sovellus synkkaa jo, kun sen avaa. Tällä iPhone synkkaa myös silloin, kun et avaa sovellusta. Kestää minuutin, tehdään kerran (${count}/${STEPS.length}).`}</p>
      <a className="btn" href="shortcuts://" style={{ margin: '4px 0 10px' }}>Avaa Komennot-sovellus</a>
      <ol className="onboard">
        {STEPS.map((s, i) => (
          <li key={s.t} className={done[i] ? 'done' : ''}>
            <button type="button" className="ob-check" aria-pressed={done[i]} aria-label={`${s.t}: ${done[i] ? 'tehty' : 'ei tehty'}`} onClick={() => toggle(i)}>{done[i] ? '✓' : ''}</button>
            <span className="ob-txt"><b>{s.ic} {s.t}</b><small>{s.d}</small></span>
          </li>
        ))}
      </ol>
      <p className="muted">Automaatiota ei voi asentaa linkistä, koska iOS ei salli sitä: jokainen tekee sen omaan puhelimeensa. Jos puhelin on lukittu tai virransäästö päällä, iOS voi ohittaa ajon, mutta sovelluksen avaus synkkaa silti.</p>
    </details>
  );
}
