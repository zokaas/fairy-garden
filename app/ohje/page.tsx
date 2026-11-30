import Link from 'next/link';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { getContest } from '@/lib/contest';
import { CONTEST_START, CREATIVE_WEEK_CAP, GROWTH, INACTIVE_DAYS, JOURNEY_GOAL, LOG_BACK_DAYS, STEPS_PER_POINT } from '@/lib/garden';
import { WEEK_GOAL } from '@/lib/weekly';
import { HAASTE_MAX_PTS } from '@/lib/haaste';
import { MANUAL_STEPS_MAX } from '@/lib/manual';

export const dynamic = 'force-dynamic';

const dm = (d: string) => `${Number(d.slice(8))}.${Number(d.slice(5, 7))}.`;
const fi = (n: number) => n.toLocaleString('fi-FI');

/** Selkokieliset säännöt koko porukalle. Luvut tulevat samoista vakioista kuin pistelaskenta, joten teksti pysyy ajan tasalla. */
export default async function Ohje() {
  if (!cookies().get('fg_token')) redirect('/');
  const contest = await getContest();
  const end = new Date(contest.end).toLocaleDateString('fi-FI', { timeZone: 'Europe/Helsinki', day: 'numeric', month: 'numeric' });
  return (
    <>
      <h1>Näin kisa toimii</h1>
      <p className="sub">💯 Tie Espanjaan: porukan reissukunto 100-reissua varten (3.–10.9.2027).</p>

      <section className="card">
        <h2>🏁 Lyhyesti</h2>
        <ul className="plain">
          <li>Kisa kestää <b>{dm(CONTEST_START)}–{end}</b>.</li>
          <li>Keräät pisteitä <b>kävelemällä, liikkumalla ja harrastamalla</b>.</li>
          <li>Eniten pisteitä kerännyt on <b>Reissumestari</b>. Muut kategoriat (askeleet, urheilu, luova, nousija ja putki) palkitaan erikseen.</li>
          <li>Samalla koko porukka etenee <b>Helsingistä Málagaan</b>, ja viikko Espanjassa (<b>3.–10.9.2027</b>) on itse reissu.</li>
        </ul>
      </section>

      <section className="card">
        <h2>🚶 Pisteet</h2>
        <ul className="plain">
          <li><b>Askeleet:</b> 1 piste / {fi(STEPS_PER_POINT)} askelta, laskettuna <b>jokaiselta päivältä erikseen</b>. Esim. 10 000 askelta = 4 p, 5 100 = 2 p, 2 400 = 0 p. Kävely ratkaisee eniten.</li>
          <li><b>Urheilu:</b> ensimmäinen tunti 1 p / 30 min, toinen tunti 0,5 p / 30 min, sen jälkeen ei lisäpisteitä. Enintään <b>3 p</b> samasta lajista samana päivänä. Näin pitkä laji (esim. kiipeily) ja lyhyt laji (esim. pilates) ovat reiluja keskenään. Jos teet samaa lajia monta kertaa samana päivänä, ne lasketaan yhteen.</li>
          <li><b>Luova harrastus:</b> 1 p / 30 min, enintään <b>{CREATIVE_WEEK_CAP / 60} h viikossa</b> ({(CREATIVE_WEEK_CAP / 30)} p). Kirjata saa enemmänkin, mutta pisteet loppuvat rajaan.</li>
          <li><b>Viikon haaste:</b> katso alla.</li>
        </ul>
      </section>

      <section className="card">
        <h2>🎯 Viikon haaste</h2>
        <p>Joka maanantai alkaa uusi haaste (esim. "Uusi laji", "Ulos!" tai "Askelviikko"). Se näkyy etusivulla, Kirjaa-sivulla ja profiilissa.</p>
        <p>Palkinto on enintään <b>{HAASTE_MAX_PTS} pistettä</b> ja se kertyy <b>suhteessa</b>: jos teet haasteesta kaksi kolmasosaa, saat noin kaksi kolmasosaa pisteistä. Mitään ei menetetä kaikki tai ei mitään -säännöllä.</p>
      </section>

      <section className="card">
        <h2>🛂 Leimat ja passi</h2>
        <p>Jokainen päivä, jolloin askeltavoite täyttyy, tuo passiisi <b>yhden leiman</b>: tavoite on <b>{fi(WEEK_GOAL.stepsRestDay)} askelta</b>, tai <b>{fi(WEEK_GOAL.stepsSportDay)}</b> jos kirjasit samalle päivälle urheilua. Joka täysi 10 000 askelta tavoitteen yli tuo <b>lisäleiman</b> (20 000 askelta = 2 leimaa).</p>
        <p>Leimat eivät anna pisteitä, vaan täyttävät passiasi ja avaavat matkamuistoja ({GROWTH.slice(1).join(', ')} leimalla): aurinkolasit, sangria, flamencohame, diskopallo ja kultainen passi.</p>
      </section>

      <section className="card">
        <h2>🇪🇸 Tie Espanjaan</h2>
        <p>Askeleesi vievät sinut matkalla Helsingistä (🇫🇮) Turun, Tukholman, Göteborgin, Kööpenhaminan, Berliinin, Hampurin, Amsterdamin, Brysselin, Pariisin, Toursin, Bordeaux'n, San Sebastiánin, Madridin ja Granadan kautta Málagaan (☀️). Uusi kaupunki tulee noin kahden viikon välein. Reitti on oikea, noin 4 900 km. Keijun taikakengillä yksi askel on 3,75 metriä.</p>
        <p>Matka päättyy <b>Málagaan</b> ({fi(JOURNEY_GOAL)} askeleen kohdalla). <b>Ensimmäinen perillä</b> saa Tienraivaaja-merkin. Jokaisessa kaupungissa voi olla bileet: kun useampi keiju on samassa kaupungissa, kortti syttyy neonbileiksi. Kaikki eivät välttämättä ehdi perille, mutta matka ja pisteet ratkaisevat kisan.</p>
      </section>

      <section className="card">
        <h2>✍️ Kirjaaminen</h2>
        <ul className="plain">
          <li><b>Askeleet</b> siirtyvät Terveys-sovelluksesta synkalla (ks. alla). Älä kirjaa niitä itse.</li>
          <li><b>Urheilun ja luovan</b> kirjaat Kirjaa-sivulla, tänään tai enintään <b>{LOG_BACK_DAYS} päivää taaksepäin</b>. Sama kirjaus kahdesti peräkkäin (tuplanapautus) estetään.</li>
          <li>Jos synkka ei toimi, puuttuvan päivän askeleet voi kirjata <b>käsin</b> (merkitään ✏️). Vain päivälle, jolla ei ole askelia, ja enintään {fi(MANUAL_STEPS_MAX)} askelta. Jos synkka tuo luvun myöhemmin, se korvaa käsin kirjatun.</li>
          <li><b>Kirjaa vain omat suorituksesi.</b> Reilu peli on kisan henki. Ylläpito voi korjata virheitä, ja outoja päiviä voidaan tarkistaa.</li>
        </ul>
      </section>

      <section className="card">
        <h2>🔥 Putki</h2>
        <p>Putki on peräkkäisten päivien määrä, joina kävelit vähintään <b>5 000 askelta</b>. Kesken oleva päivä ei katkaise putkea. Putki ei anna pisteitä, mutta se avaa merkkejä.</p>
      </section>

      <section className="card">
        <h2>😴 Jos et synkkaa</h2>
        <p>Jos askeleita ei ole synkattu <b>{INACTIVE_DAYS} päivään</b>, sinut piilotetaan listoilta (Kisa-sivulla voi näyttää kaikki). Pisteesi säilyvät, ja palaat näkyviin heti seuraavasta synkasta.</p>
      </section>

      <section className="card">
        <h2>🏆 Palkinnot</h2>
        <ul className="plain">
          <li><b>Reissumestari</b>: eniten pisteitä kauden lopussa.</li>
          <li><b>Kategoriavoittajat</b>: eniten askeleita, urheilua, luovaa, paras nousu viikosta toiseen, pisin putki ja paras päivä.</li>
          <li>Palkinnot jaetaan 100-reissulla Espanjassa 3.–10.9.2027.</li>
        </ul>
      </section>

      <section className="card">
        <h2>👟 Miten askeleet päivittyvät?</h2>
        <p>Askeleet siirtyvät iPhonesta <b>Fairy Garden -oikotiellä</b> (komennon nimi ei muutu) itsestään, kun avaat sovelluksen Koti-valikosta (enintään 2 tunnin välein), tai etusivun napista. Asennus tehdään kerran. Vaiheet, tilan tarkistus ja ongelmanratkaisu: <Link href="/shortcut">Askelten synkka →</Link></p>
      </section>

      <section className="card">
        <h2>🔔 Ilmoitukset</h2>
        <p>Laita ilmoitukset päälle Profiilissa (sovellus pitää olla lisättynä Koti-valikkoon). Saat muistutuksen puuttuvista askelista, ilmoituksen kukista ja merkeistä sekä maanantaisin viime viikon yhteenvedon ja uuden haasteen.</p>
      </section>

      <div className="row">
        <Link className="btn" href="/shortcut">Askelten synkka</Link>
        <Link className="btn ghost" href="/kisa">Takaisin kisaan</Link>
      </div>
    </>
  );
}
