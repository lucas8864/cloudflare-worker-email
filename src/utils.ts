export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}

export function getId(): string {
  return crypto.randomUUID();
}

export function safeFilename(name: string): string {
  return name.replace(/[^\w.\- ()]/g, "_").slice(0, 180) || "attachment.bin";
}

export function parseLimit(value: string | null, fallback = 30): number {
  if (value === null || value.trim() === "") return fallback;
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(100, Math.max(1, Math.floor(n)));
}

export function asIso(value: Date | string | undefined): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export async function writeLog(
  db: D1Database,
  action: string,
  targetId: string | null,
  detail: string | null
): Promise<void> {
  await db.prepare(
    "INSERT INTO activity_logs (id, action, target_id, detail, created_at) VALUES (?, ?, ?, ?, ?)"
  ).bind(getId(), action, targetId, detail, new Date().toISOString()).run();
}
