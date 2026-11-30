'use client';
import { useEffect, useState } from 'react';

const STEPS = [
  { t: 'Avaa Komennot-sovellus', d: 'Napauta alla olevaa nappia, niin Komennot aukeaa. Valitse sitten alhaalta välilehti Automaatio.', ic: '📲' },
  { t: 'Uusi automaatio: Vuorokaudenaika', d: 'Paina + ja valitse Vuorokaudenaika. Aseta kellonajaksi 21:00 ja toistoksi Päivittäin.', ic: '🕘' },
  { t: 'Suorita komento: Fairy Garden', d: 'Valitse Suorita komento ja sitten Fairy Garden.', ic: '🧚' },
  { t: 'Suorita heti', d: 'Valitse Suorita heti (ei “Kysy ennen suorittamista”) ja paina Valmis.', ic: '✅' },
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
    <section className={`card ${all ? 'quests all' : 'nudge'}`}>
      <h2>🤖 Automaattinen synkka (suositus)</h2>
      {all ? (
        <p><b>Valmis! 🎉</b> iPhone synkkaa nyt itse joka ilta. Voit tehdä saman toiselle kellonajalle (esim. 07:00), niin synkka onnistuu varmemmin.</p>
      ) : (
        <p>Kun tämä on tehty, sinun ei tarvitse enää synkata itse. Kestää minuutin ja tehdään vain kerran. Merkitse askeleet tehdyiksi sitä mukaa kun etenet ({count}/{STEPS.length}).</p>
      )}
      <a className="btn" href="shortcuts://" style={{ marginBottom: 10 }}>Avaa Komennot-sovellus</a>
      <ol className="onboard">
        {STEPS.map((s, i) => (
          <li key={s.t} className={done[i] ? 'done' : ''}>
            <button type="button" className="ob-check" aria-pressed={done[i]} aria-label={`${s.t}: ${done[i] ? 'tehty' : 'ei tehty'}`} onClick={() => toggle(i)}>{done[i] ? '✓' : ''}</button>
            <span className="ob-txt"><b>{s.ic} {s.t}</b><small>{s.d}</small></span>
          </li>
        ))}
      </ol>
      <p className="muted">Miksi käsin? iOS ei salli automaation asentamista linkistä, vaan jokainen tekee sen itse omaan puhelimeensa. Jos puhelin on lukittu tai virransäästö päällä, iOS voi ohittaa ajon, mutta sovelluksen avaaminen synkkaa joka tapauksessa.</p>
    </section>
  );
}
