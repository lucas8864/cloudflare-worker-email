import type { Env } from "./types";

/** Permanently delete one email: R2 raw + attachments first, then D1 rows. */
export async function purgeEmail(env: Env, id: string, rawKey: string | null): Promise<void> {
  const atts = await env.DB.prepare(
    "SELECT r2_key FROM attachments WHERE email_id = ?"
  ).bind(id).all<{ r2_key: string }>();
  const keys = [rawKey, ...(atts.results || []).map((a) => a.r2_key)];
  await Promise.all(keys.filter(Boolean).map((key) => env.MAIL_BUCKET.delete(key as string)));
  await env.DB.batch([
    env.DB.prepare("DELETE FROM attachments WHERE email_id = ?").bind(id),
    env.DB.prepare("DELETE FROM emails WHERE id = ?").bind(id)
  ]);
}

/** Permanently delete trash older than 30 days, at most 100 per call. */
export async function purgeExpiredTrash(env: Env): Promise<number> {
  const cutoff = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
  const rows = await env.DB.prepare(
    `SELECT id, raw_key FROM emails
     WHERE status = 'trashed' AND deleted_at IS NOT NULL AND deleted_at < ?
     ORDER BY deleted_at ASC LIMIT 100`
  ).bind(cutoff).all<{ id: string; raw_key: string | null }>();
  let purged = 0;
  for (const row of rows.results || []) {
    try { await purgeEmail(env, row.id, row.raw_key); purged++; }
    catch (error) { console.error("purgeExpiredTrash failed", row.id, error); }
  }
  return purged;
}
