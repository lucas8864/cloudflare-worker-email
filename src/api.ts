import type { Env, EmailRecord } from "./types";
import { json, parseLimit, writeLog } from "./utils";

async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  // Compare SHA-256 digests so neither length nor content short-circuits.
  const [aDigest, bDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b))
  ]);
  const aBytes = new Uint8Array(aDigest);
  const bBytes = new Uint8Array(bDigest);
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) diff |= aBytes[i] ^ bBytes[i];
  return diff === 0;
}

async function isAuthorized(request: Request, env: Env): Promise<boolean> {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!env.ADMIN_TOKEN || !token) return false;
  return timingSafeEqual(token, env.ADMIN_TOKEN);
}

// Best-effort brute-force brake for failed auth attempts. This is per-isolate
// memory only; for real protection put the dashboard behind Cloudflare
// Access and/or a WAF rate-limiting rule.
const failedAuth = new Map<string, { count: number; resetAt: number }>();
const FAILED_AUTH_LIMIT = 20;
const FAILED_AUTH_WINDOW_MS = 5 * 60 * 1000;

function clientKey(request: Request): string {
  return request.headers.get("cf-connecting-ip") || "unknown";
}

function isAuthRateLimited(request: Request): boolean {
  const entry = failedAuth.get(clientKey(request));
  if (!entry || Date.now() > entry.resetAt) return false;
  return entry.count >= FAILED_AUTH_LIMIT;
}

function recordFailedAuth(request: Request): void {
  const key = clientKey(request);
  const now = Date.now();
  const entry = failedAuth.get(key);
  if (!entry || now > entry.resetAt) {
    failedAuth.set(key, { count: 1, resetAt: now + FAILED_AUTH_WINDOW_MS });
  } else {
    entry.count += 1;
  }
  // Opportunistic cleanup so the map cannot grow unbounded.
  if (failedAuth.size > 1000) {
    for (const [k, v] of failedAuth) {
      if (now > v.resetAt) failedAuth.delete(k);
    }
  }
}

function corsHeaders(request: Request): HeadersInit {
  // Same-origin only: the admin UI is served by this Worker, so no
  // cross-origin access is needed. Echo the Origin back only when it
  // matches the request host.
  const origin = request.headers.get("origin");
  const headers: Record<string, string> = {
    "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "access-control-allow-headers": "Authorization,Content-Type",
    "vary": "Origin"
  };
  if (origin) {
    try {
      if (new URL(origin).host === new URL(request.url).host) {
        headers["access-control-allow-origin"] = origin;
      }
    } catch {
      // Malformed Origin: no CORS grant.
    }
  }
  return headers;
}

export async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(request) });
  if (path === "/api/health") return json({ ok: true, app: env.APP_NAME || "Email Manager" });

  if (isAuthRateLimited(request)) {
    return json({ error: "Too many failed attempts, try again later" }, 429);
  }
  if (!(await isAuthorized(request, env))) {
    recordFailedAuth(request);
    return json({ error: "Unauthorized" }, 401);
  }

  try {
    if (path === "/api/stats" && request.method === "GET") {
      const [total, unread, today] = await Promise.all([
        env.DB.prepare("SELECT COUNT(*) AS count FROM emails").first<{ count: number }>(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM emails WHERE status = 'unread'").first<{ count: number }>(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM emails WHERE received_at >= ?")
          .bind(new Date(new Date().setHours(0, 0, 0, 0)).toISOString())
          .first<{ count: number }>()
      ]);
      return json({ total: total?.count || 0, unread: unread?.count || 0, today: today?.count || 0 });
    }

    if (path === "/api/emails" && request.method === "GET") {
      const q = (url.searchParams.get("q") || "").trim().slice(0, 200);
      const status = url.searchParams.get("status");
      const limit = parseLimit(url.searchParams.get("limit"));
      const cursor = url.searchParams.get("before");
      const clauses: string[] = [];
      const values: unknown[] = [];
      if (q) {
        clauses.push("(subject LIKE ? OR envelope_from LIKE ? OR envelope_to LIKE ? OR text_body LIKE ?)");
        const term = `%${q}%`;
        values.push(term, term, term, term);
      }
      if (status && ["unread", "read", "archived"].includes(status)) {
        clauses.push("status = ?");
        values.push(status);
      }
      if (cursor) {
        clauses.push("received_at < ?");
        values.push(cursor);
      }
      const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
      const result = await env.DB.prepare(
        `SELECT id, message_id, envelope_from, envelope_to, header_from, subject,
          received_at, message_date, status, processing_status, size_bytes
         FROM emails ${where} ORDER BY received_at DESC LIMIT ?`
      ).bind(...values, limit).all();
      return json({ emails: result.results || [] });
    }

    const detailMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)$/i);
    if (detailMatch && request.method === "GET") {
      const email = await env.DB.prepare("SELECT * FROM emails WHERE id = ?")
        .bind(detailMatch[1]).first<EmailRecord>();
      if (!email) return json({ error: "Not found" }, 404);
      const attachments = await env.DB.prepare(
        "SELECT id, filename, content_type, size_bytes, inline_content_id FROM attachments WHERE email_id = ?"
      ).bind(email.id).all();
      return json({ email, attachments: attachments.results || [] });
    }

    const statusMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)\/status$/i);
    if (statusMatch && request.method === "PATCH") {
      const body = await request.json() as { status?: string };
      if (!body.status || !["unread", "read", "archived"].includes(body.status)) {
        return json({ error: "Invalid status" }, 400);
      }
      const result = await env.DB.prepare("UPDATE emails SET status = ? WHERE id = ?")
        .bind(body.status, statusMatch[1]).run();
      if (!result.meta.changes) return json({ error: "Not found" }, 404);
      await writeLog(env.DB, "email.status", statusMatch[1], body.status);
      return json({ ok: true });
    }

    const attachmentMatch = path.match(/^\/api\/attachments\/([0-9a-f-]+)$/i);
    if (attachmentMatch && request.method === "GET") {
      const row = await env.DB.prepare(
        "SELECT filename, content_type, r2_key FROM attachments WHERE id = ?"
      ).bind(attachmentMatch[1]).first<{ filename: string; content_type: string; r2_key: string }>();
      if (!row) return json({ error: "Not found" }, 404);
      const object = await env.MAIL_BUCKET.get(row.r2_key);
      if (!object) return json({ error: "Attachment missing from storage" }, 404);
      return new Response(object.body, {
        headers: {
          "content-type": row.content_type || "application/octet-stream",
          "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(row.filename)}`,
          "cache-control": "private, no-store",
          "x-content-type-options": "nosniff"
        }
      });
    }

    const rawMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)\/raw$/i);
    if (rawMatch && request.method === "GET") {
      const row = await env.DB.prepare("SELECT raw_key FROM emails WHERE id = ?")
        .bind(rawMatch[1]).first<{ raw_key: string }>();
      if (!row) return json({ error: "Not found" }, 404);
      const object = await env.MAIL_BUCKET.get(row.raw_key);
      if (!object) return json({ error: "Raw message missing" }, 404);
      return new Response(object.body, {
        headers: {
          "content-type": "message/rfc822",
          "content-disposition": `attachment; filename="${rawMatch[1]}.eml"`,
          "cache-control": "private, no-store",
          "x-content-type-options": "nosniff"
        }
      });
    }

    if (path === "/api/addresses" && request.method === "GET") {
      const rows = await env.DB.prepare(
        "SELECT id, address, enabled, note, created_at FROM email_addresses ORDER BY address"
      ).all();
      return json({ addresses: rows.results || [] });
    }

    if (path === "/api/addresses" && request.method === "POST") {
      const body = await request.json() as { address?: string; note?: string };
      const address = (body.address || "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) return json({ error: "Invalid email address" }, 400);
      const id = crypto.randomUUID();
      await env.DB.prepare(
        "INSERT INTO email_addresses (id, address, note, created_at) VALUES (?, ?, ?, ?)"
      ).bind(id, address, (body.note || "").slice(0, 200), new Date().toISOString()).run();
      await writeLog(env.DB, "address.create", id, address);
      return json({ ok: true, id }, 201);
    }

    if (path === "/api/rules" && request.method === "GET") {
      const rows = await env.DB.prepare("SELECT * FROM email_rules ORDER BY created_at DESC").all();
      return json({ rules: rows.results || [] });
    }

    if (path === "/api/rules" && request.method === "POST") {
      const body = await request.json() as {
        name?: string; field?: string; operator?: string; value?: string; action?: string;
      };
      const allowed = {
        field: ["from", "to", "subject", "text"],
        operator: ["contains", "equals", "starts_with"],
        action: ["archive", "mark_read", "block"]
      };
      if (!body.name?.trim() || !allowed.field.includes(body.field as never) ||
          !allowed.operator.includes(body.operator as never) || !allowed.action.includes(body.action as never) ||
          !body.value?.trim()) return json({ error: "Invalid rule" }, 400);
      const id = crypto.randomUUID();
      await env.DB.prepare(
        `INSERT INTO email_rules (id, name, field, operator, value, action, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(id, body.name.slice(0, 100), body.field, body.operator, body.value.slice(0, 300),
        body.action, new Date().toISOString()).run();
      return json({ ok: true, id }, 201);
    }

    return json({ error: "Not found" }, 404);
  } catch (error) {
    // Log details server-side; never leak internal error text to clients.
    console.error("API error", error);
    return json({ error: "Internal error" }, 500);
  }
}
