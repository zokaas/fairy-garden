import Link from 'next/link';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { getContest } from '@/lib/contest';
import { CONTEST_START, CREATIVE_WEEK_CAP, GROWTH, JOURNEY_GATE, JOURNEY_GOAL, STEPS_PER_POINT } from '@/lib/garden';
import { WEEK_GOAL } from '@/lib/weekly';
import { HAASTE_MAX_PTS } from '@/lib/haaste';

export const dynamic = 'force-dynamic';

const dm = (d: string) => `${Number(d.slice(8))}.${Number(d.slice(5, 7))}.`;
const fi = (n: number) => n.toLocaleString('fi-FI');

export default async function Ohje() {
  if (!cookies().get('fg_token')) redirect('/');
  const contest = await getContest();
  const end = new Date(contest.end).toLocaleDateString('fi-FI', { timeZone: 'Europe/Helsinki', day: 'numeric', month: 'numeric' });
  return (
    <>
      <h1>Näin kisa toimii</h1>
      <p className="sub">Kuka on reippain keiju? Kisa alkaa {dm(CONTEST_START)} ja päättyy {end}. Eniten pisteitä kerännyt voittaa.</p>

      <section className="card">
        <h2>🏁 Pisteet</h2>
        <ul className="plain">
          <li>🚶 <b>1 piste / {fi(STEPS_PER_POINT)} askelta</b>, laskettuna <b>jokaiselta päivältä erikseen</b> (esim. 5 100 askelta päivässä = 2 p, 2 400 askelta = 0 p). Kävely ratkaisee eniten. Askeleet tulevat itsestään Terveys-sovelluksesta.</li>
          <li>💪 <b>Urheilu: ensimmäinen tunti 1 p / 30 min, toinen tunti 0,5 p / 30 min</b>, sen jälkeen ei lisäpisteitä (enintään <b>3 p</b> samasta lajista samana päivänä). Näin pitkä ja lyhyt laji ovat reiluja keskenään.</li>
          <li>🎨 <b>1 piste / 30 min luovaa harrastusta</b> (piirtäminen, virkkaus, lukeminen…). Pisteitä enintään <b>{CREATIVE_WEEK_CAP / 60} h viikossa</b>.</li>
        </ul>
      </section>

      <section className="card">
        <h2>🎯 Viikon haaste</h2>
        <p>Joka maanantai alkaa uusi <b>viikon haaste</b> (esim. "Uusi laji", "Ulos!" tai "Askelviikko"). Se näkyy etusivulla, Kirjaa-sivulla ja profiilissa.</p>
        <p><b>Palkinto on enintään {HAASTE_MAX_PTS} pistettä ja se kertyy suhteessa:</b> jos teet haasteesta kaksi kolmasosaa, saat noin kaksi kolmasosaa pisteistä. Mitään ei menetetä "kaikki tai ei mitään" -säännöllä.</p>
      </section>

      <section className="card">
        <h2>🌸 Kukat ja puutarha</h2>
        <p>Jokainen päivä, jolloin askeltavoite täyttyy, kasvattaa puutarhaasi <b>yhden kukan</b>, ja jokainen täysi 10 000 askelta tavoitteen yli tuo <b>lisäkukan</b> (20 000 askelta = 2 kukkaa, 30 000 = 3). Puutarhan edessä kasvaa <b>päivän nuppu</b>, joka venyy askelten mukana (neljä vaihetta) ja puhkeaa kukaksi, kun tavoite täyttyy. Puutarha muuttuu kukkien mukana: {GROWTH.slice(1).join(', ')} kukalla aukeaa uusia näkymiä.</p>
      </section>

      <section className="card">
        <h2>🔥 Putki</h2>
        <p>Putki on peräkkäisten päivien määrä, joina kävelit vähintään <b>5 000 askelta</b>. Kesken oleva päivä ei katkaise putkea. Putki ei vaikuta kukkiin, mutta se avaa merkkejä.</p>
      </section>

      <section className="card">
        <h2>🥂 Matka Albertinkadulle</h2>
        <p>Haltijasi kulkee polkua omilla askelillasi kohti <b>Gaalan porttia</b> ({fi(JOURNEY_GATE)} askelta). Se on niin kaukana, että portille ehtii vain ahkera kävelijä.</p>
        <p>🚪 <b>Portti aukeaa kisan päättyessä</b>, juuri ennen gaalaa. Silloin kaikki keijut kulkevat viimeisen osuuden yhdessä Albertinkadulle ({fi(JOURNEY_GOAL)} askeleen kohdalle): ne, jotka ehtivät portille aiemmin, odottivat siellä, ja ne, jotka eivät ehtineet, kuljetetaan taikavaunulla mukaan. Kukaan ei jää taakse, ja kaikki saapuvat samaan aikaan.</p>
      </section>

      <section className="card">
        <h2>👟 Miten askeleet päivittyvät?</h2>
        <p>Askeleet siirtyvät iPhonesta <b>Fairy Garden -oikotiellä</b> itsestään, kun avaat sovelluksen Koti-valikosta (enintään 2 tunnin välein), tai etusivun napista. Asennus tehdään kerran. Vaiheet, tilan tarkistus ja ongelmanratkaisu: <Link href="/shortcut">Askelten synkka →</Link></p>
      </section>

      <section className="card">
        <h2>🔔 Ilmoitukset</h2>
        <p>Laita ilmoitukset päälle Profiilissa (sovellus pitää olla lisättynä Koti-valikkoon). Saat muistutuksen puuttuvista askelista ja maanantaisin viime viikon yhteenvedon.</p>
      </section>

      <div className="row">
        <Link className="btn" href="/shortcut">Askelten synkka</Link>
        <Link className="btn ghost" href="/kisa">Takaisin kisaan</Link>
      </div>
    </>
  );
}
