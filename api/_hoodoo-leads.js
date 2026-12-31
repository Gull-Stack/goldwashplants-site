// Keeps a copy of each real lead in Hoodoo's leads database (Neon project hoodoo-leads), which
// https://hq.usehoodoo.ai/leads reads. Same file on every connected site; the underscore keeps
// Vercel from serving it as a route. LEADS_DATABASE_URL is this site's own login: it can add
// its own leads and mark them, and cannot read any. Nothing here throws, so a database problem
// never stops the email. Set 31 Dec 2026.
import { randomUUID } from 'node:crypto';

const text = (v, max) => (v == null ? '' : String(v)).trim().slice(0, max);

async function sql(query, params) {
  const url = process.env.LEADS_DATABASE_URL;
  if (!url) { console.error('[LEADS COPY] LEADS_DATABASE_URL is not set, no copy saved'); return false; }
  try {
    const r = await fetch(`https://${new URL(url).hostname}/sql`, {
      method: 'POST',
      headers: { 'Neon-Connection-String': url, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, params }),
      signal: AbortSignal.timeout(3000),
    });
    // The status only: an error body can quote the customer's details.
    if (!r.ok) console.error(`[LEADS COPY] database refused the write: ${r.status}`);
    return r.ok;
  } catch (e) {
    console.error(`[LEADS COPY] could not reach the database: ${e && e.name}`);
    return false;
  }
}

/** Save the lead before anyone is told about it. Returns its id for markLead. */
export async function saveLead(client, l) {
  const id = randomUUID();
  await sql(
    `insert into leads (id, client, name, phone, email, address, city, state, zip, service, message)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [id, client, text(l.name, 200), text(l.phone, 60), text(l.email, 254), text(l.address, 300), text(l.city, 120),
      text(l.state, 40), text(l.zip, 20), text(l.service, 200), text(l.message, 8000)]);
  return id;
}

/** Record whether the client was told. */
export function markLead(id, reached, note = '') {
  return sql('update leads set status = $2, forward_note = $3 where id = $1', [id, reached ? 'forwarded' : 'failed', text(note, 200)]);
}
