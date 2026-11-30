import 'server-only';
import { db } from './db';
import { DEMO } from './demo';
import { loadGarden } from './data';
import { BADGES } from './badges';
import { UNLOCKS, weekStart, helsinkiDay } from './garden';
import { sendPush } from './push';
import { stopReports } from './arrivals';

type Ach = { key: string; title: string; body: string };

/** Kaikki tähän mennessä saavutetut asiat. Avain on pysyvä, joten sama saavutus ilmoitetaan vain kerran. */
async function achievements(): Promise<Ach[]> {
  const { board } = await loadGarden();
  const out: Ach[] = [];
  const wk = weekStart(helsinkiDay());
  for (const f of board) {
    for (const id of f.badges) {
      const b = BADGES.find((x) => x.id === id);
      if (b) out.push({ key: `b:${f.id}:${id}`, title: `${b.emoji} ${f.name} sai merkin`, body: `${b.name}: ${b.desc}` });
    }
    for (const u of UNLOCKS) if (f.flowers >= u.at) out.push({ key: `g:${f.id}:${u.at}`, title: `🛂 ${f.name}: uusi matkamuisto`, body: `${u.at} leimaa: ${u.text}` });
  }
  for (const r of stopReports(board)) {
    if (r.first) {
      const names = r.first.fairies.map((f) => f.name).join(' ja ');
      out.push({ key: `first:${r.stop.name}`, title: `🥇 Ensimmäisenä ${r.stop.emoji} ${r.stop.name}`, body: `${names} ehti ensimmäisenä (${Number(r.first.day.slice(8))}.${Number(r.first.day.slice(5, 7))}.)${r.stop.hello ? ` ${r.stop.hello}` : ''}` });
    }
    if (r.here.length >= 2) {
      const ids = r.here.map((f) => f.id).sort().join(',');
      out.push({ key: `party:${r.stop.name}:${ids}`, title: `${r.stop.party} Bileet: ${r.stop.name}`, body: `${r.here.map((f) => f.name).join(', ')} ovat samassa kaupungissa: ${r.stop.partyText}` });
    }
  }
  return out;
}

/**
 * Ilmoittaa kaikille uusista saavutuksista (merkit, puutarhan palkinnot).
 * Ensimmäisellä ajolla nykyiset saavutukset vain merkitään ilmoitetuiksi, jotta vanhoista ei tule ilmoitusryöppyä.
 * Virheet eivät kaada kutsujaa; jos taulua ei ole (migraatio 007), ei tehdä mitään.
 */
export async function announceAchievements(): Promise<void> {
  if (DEMO) return;
  try {
    const supabase = db();
    const { count, error: cErr } = await supabase.from('announced').select('key', { count: 'exact', head: true });
    if (cErr) return;
    const all = await achievements();
    if (all.length === 0) return;
    const { data: fresh, error } = await supabase.from('announced').upsert(all.map((a) => ({ key: a.key })), { onConflict: 'key', ignoreDuplicates: true }).select('key');
    if (error || (count ?? 0) === 0) return; // ensimmäinen ajo: vain pohjatilanne talteen
    const keys = new Set((fresh ?? []).map((r) => r.key as string));
    const news = all.filter((a) => keys.has(a.key)).slice(0, 5);
    for (const a of news) await sendPush({ title: a.title, body: a.body, url: '/kisa' });
  } catch {}
}
