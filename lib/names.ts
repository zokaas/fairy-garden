import 'server-only';
import { db } from './db';

/**
 * Hakee keijut näyttönimen kanssa. `name` palautetaan näyttönimenä (tai kirjautumisnimenä, jos näyttönimeä ei ole),
 * `login_name` on aina kirjautumisnimi. Jos saraketta display_name ei ole vielä (migraatio 009), käytetään pelkkää nimeä.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function fairyRows(cols: string, apply?: (q: any) => any): Promise<{ data: any[]; error: unknown }> {
  const supabase = db();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const run = (c: string) => (apply ? apply(supabase.from('fairies').select(c)) : supabase.from('fairies').select(c)) as Promise<{ data: any; error: unknown }>;
  const first = await run(`${cols}, display_name`);
  if (!first.error) {
    const rows = (Array.isArray(first.data) ? first.data : first.data ? [first.data] : []) as { name?: string; display_name?: string | null }[];
    return { data: rows.map((r) => ({ ...r, login_name: r.name, name: r.display_name || r.name })), error: null };
  }
  const second = await run(cols);
  const rows = (Array.isArray(second.data) ? second.data : second.data ? [second.data] : []) as { name?: string }[];
  return { data: rows.map((r) => ({ ...r, login_name: r.name })), error: second.error };
}
