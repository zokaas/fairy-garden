'use server';
import { randomBytes } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { bustData } from '@/lib/cache';
import { db } from '@/lib/db';
import { loadGarden } from '@/lib/data';
import { AVATAR_BGS, AVATAR_EMOJIS } from '@/lib/avatar';
import { fairyName, helsinkiDay, isDay } from '@/lib/garden';
import { hashPin } from '@/lib/pin';
import { HAASTEET, haasteWeeks } from '@/lib/haaste';

const TEST = '🧪 ';

async function requireAdmin() {
  const { me } = await loadGarden();
  if (!me?.isAdmin) redirect('/');
  return me;
}
const done = (msg: string) => {
  revalidatePath('/', 'layout');
  bustData();
  redirect(`/yllapito?ok=${encodeURIComponent(msg)}`);
};

export async function adminSetSteps(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const steps = Math.round(Number(formData.get('steps')));
  const dayRaw = formData.get('day');
  const day = isDay(dayRaw) ? dayRaw : helsinkiDay();
  if (!id || !Number.isFinite(steps) || steps < 0 || steps > 200_000) return;
  const row = { fairy_id: id, day, steps, updated_at: new Date().toISOString() };
  const { error } = await db().from('steps').upsert({ ...row, manual: false });
  if (error) await db().from('steps').upsert(row);
  done('Askeleet tallennettu');
}

export async function adminResetPassword(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const pin = String(formData.get('pin') ?? '');
  if (!id || pin.length < 4) return;
  await db().from('fairies').update({ pin_hash: hashPin(pin) }).eq('id', id);
  done('Salasana vaihdettu');
}

export async function adminDelete(formData: FormData) {
  const me = await requireAdmin();
  const id = String(formData.get('id') ?? '');
  if (!id || id === me.id) return;
  await db().from('fairies').delete().eq('id', id);
  done('Keiju poistettu');
}

export async function seedTest() {
  await requireAdmin();
  const supabase = db();
  const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
  const today = new Date(`${helsinkiDay()}T12:00:00Z`);
  for (let i = 0; i < 8; i++) {
    const name = `${TEST}${fairyName()}`.slice(0, 30);
    const { data: f } = await supabase
      .from('fairies')
      .insert({ name, token: randomBytes(18).toString('base64url'), avatar_emoji: AVATAR_EMOJIS[rnd(0, AVATAR_EMOJIS.length - 1)], avatar_bg: AVATAR_BGS[rnd(0, AVATAR_BGS.length - 1)] })
      .select('id')
      .maybeSingle();
    if (!f) continue;
    const days = rnd(4, 40);
    const rows = Array.from({ length: days }, (_, k) => {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - k);
      return { fairy_id: f.id, day: d.toISOString().slice(0, 10), steps: rnd(2500, 16000) };
    });
    await supabase.from('steps').upsert(rows);
    const sports = ['Juoksu', 'Sali', 'Jooga', 'Tanssi', 'Pyöräily'];
    await supabase.from('workouts').insert(Array.from({ length: rnd(0, 8) }, () => ({ fairy_id: f.id, day: helsinkiDay(), sport: sports[rnd(0, 4)], minutes: rnd(15, 90) })));
  }
  done('8 testikeijua luotu');
}

export async function clearTest() {
  await requireAdmin();
  await db().from('fairies').delete().like('name', `${TEST}%`);
  done('Testikeijut poistettu');
}

export async function saveContest(formData: FormData) {
  await requireAdmin();
  const end = String(formData.get('end') ?? '');
  const prize = String(formData.get('prize') ?? '').trim().slice(0, 200);
  const rows: { key: string; value: string }[] = [{ key: 'contest_prize', value: prize }];
  // datetime-local antaa muodon YYYY-MM-DDTHH:mm Helsingin aikaa
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(end)) {
    const probe = new Date(`${end}:00Z`);
    const offset = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', timeZoneName: 'shortOffset' }).formatToParts(probe).find((x) => x.type === 'timeZoneName')?.value ?? 'GMT+2';
    const h = Number(offset.replace('GMT', '').replace('+', '')) || 2;
    rows.push({ key: 'contest_end', value: `${end}:00+${String(h).padStart(2, '0')}:00` });
  }
  await db().from('settings').upsert(rows);
  done('Kisan asetukset tallennettu');
}

export async function testPush() {
  const me = await requireAdmin();
  const { sendPush } = await import('@/lib/push');
  const n = await sendPush({ title: 'Testi ✨', body: 'Ilmoitukset toimivat, keiju!', url: '/' }, [me.id]);
  const { vapidProblem } = await import('@/lib/push');
  done(n > 0 ? 'Testi-ilmoitus lähetetty' : vapidProblem() ?? 'Sinulla ei ole ilmoitustilausta. Laita ilmoitukset päälle Profiilissa (sovellus kotivalikosta)');
}

export async function testWeekly() {
  const me = await requireAdmin();
  const { sendWeeklySummary } = await import('@/lib/summary');
  const r = await sendWeeklySummary(me.id);
  const { vapidProblem } = await import('@/lib/push');
  done(r.sent > 0 ? 'Viikkoyhteenveto lähetetty itsellesi' : vapidProblem() ?? 'Sinulla ei ole ilmoitustilausta. Laita ilmoitukset päälle Profiilissa');
}

function dm(d: string) {
  return `${Number(d.slice(8))}.${Number(d.slice(5, 7))}.`;
}

async function watchRows() {
  const [{ board }, raw] = await Promise.all([loadGarden(), (await import('@/lib/data')).loadRaw()]);
  const { syncWatch } = await import('@/lib/watch');
  return syncWatch(board, raw.steps);
}

/** Muistutus yhdelle keijulle: kertoo puuttuvat päivät ja kehottaa synkkaamaan. */
export async function remindFairy(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const row = (await watchRows()).find((r) => r.fairy.id === id);
  if (!row) return;
  const { sendPush } = await import('@/lib/push');
  const body = row.missing.length ? `Askeleet puuttuvat päiviltä ${row.missing.map(dm).join(', ')}. Avaa sovellus ja paina Synkkaa askeleet nyt. Automaattinen synkka (Askelten synkka -sivu) hoitaa tämän jatkossa itse.` : 'Muista synkata askeleesi. Avaa sovellus ja paina Synkkaa askeleet nyt. Automaattinen synkka (Askelten synkka -sivu) hoitaa tämän jatkossa itse.';
  const n = await sendPush({ title: '💯 Tie Espanjaan', body, url: '/' }, [id]);
  done(n > 0 ? `Muistutus lähetetty: ${row.fairy.name}` : `${row.fairy.name}: ei ilmoituksia päällä, muistutusta ei voitu lähettää`);
}

/** Muistutus kaikille, joilta puuttuu päiviä (ja joilla ilmoitukset ovat päällä). */
export async function remindAll() {
  await requireAdmin();
  const rows = (await watchRows()).filter((r) => r.level === 'warn' || r.level === 'alert');
  const { sendPush } = await import('@/lib/push');
  let sent = 0;
  for (const r of rows) {
    sent += await sendPush({ title: '💯 Tie Espanjaan', body: `Askeleet puuttuvat päiviltä ${r.missing.map(dm).join(', ')}. Avaa sovellus ja paina Synkkaa askeleet nyt. Automaattinen synkka (Askelten synkka -sivu) hoitaa tämän jatkossa itse.`, url: '/' }, [r.fairy.id]);
  }
  done(`Muistutus lähetetty ${sent} keijulle (${rows.length} puuttuvaa)`);
}

/** Viikon haasteen valinta ylläpidosta: tyhjä valinta palauttaa viikon oletushaasteen. */
export async function saveHaaste(formData: FormData) {
  await requireAdmin();
  const week = String(formData.get('week') ?? '');
  const id = String(formData.get('id') ?? '');
  if (!haasteWeeks().includes(week)) return;
  const { data } = await db().from('settings').select('value').eq('key', 'haaste').maybeSingle();
  let cur: Record<string, string> = {};
  try {
    cur = JSON.parse((data?.value as string | undefined) ?? '{}') as Record<string, string>;
  } catch {
    cur = {};
  }
  if (HAASTEET.some((h) => h.id === id)) cur[week] = id;
  else delete cur[week];
  await db().from('settings').upsert({ key: 'haaste', value: JSON.stringify(cur) });
  done('Viikon haaste tallennettu');
}

/** Uudelle kaudelle: antaa kaikille keijuille uuden satunnaisen näyttönimen (kirjautumisnimi ei muutu). Vaatii vahvistusruudun; testikeijut (🧪) ohitetaan. Jokainen voi vaihtaa nimensä profiilissa. */
export async function renameAll(formData: FormData) {
  await requireAdmin();
  if (formData.get('confirm') !== 'yes') return done('Ruksaa vahvistus ensin, nimiä ei muutettu');
  const supabase = db();
  const { data } = await supabase.from('fairies').select('id, name');
  const rows = (data ?? []).filter((f) => !String(f.name).includes('🧪'));
  const taken = new Set<string>();
  let n = 0;
  for (const f of rows) {
    let name = '';
    for (let i = 0; i < 50; i++) {
      const c = fairyName();
      if (!taken.has(c.toLowerCase())) { name = c; break; }
    }
    if (!name) continue;
    taken.add(name.toLowerCase());
    const { error } = await supabase.from('fairies').update({ display_name: name }).eq('id', f.id);
    if (!error) n++;
  }
  revalidatePath('/', 'layout');
  bustData();
  done(`Uudet nimet annettu ${n} keijulle`);
}
