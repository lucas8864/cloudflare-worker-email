import type { Env, EmailRecord } from "./types";
import { json, parseLimit, writeLog, getId } from "./utils";
import {
  bootstrapRequired, createAdminSession, createSession, deleteOtherSessions, destroySession,
  getPrincipal, hashPassword,
  publicUser, timingSafeEqual, validatePassword, validateUsername, verifyPassword,
  type Principal, type UserRow
} from "./auth";
import { deleteRoutingRule, syncRoutingRule } from "./cloudflare";
import { getSettings, saveSettings, PUBLIC_SETTING_KEYS, type SystemSettings } from "./settings";
import { purgeEmail, purgeExpiredTrash } from "./trash";

// Best-effort brute-force brake for failed auth attempts. Per-isolate memory
// only; for real protection also use Cloudflare Access / WAF rate limiting.
const failedAuth = new Map<string, { count: number; resetAt: number }>();
const FAILED_AUTH_LIMIT = 20;
const FAILED_AUTH_WINDOW_MS = 5 * 60 * 1000;

function clientKey(request: Request): string {
  return request.headers.get("cf-connecting-ip") || "unknown";
}
function isAuthRateLimited(request: Request): boolean {
  const entry = failedAuth.get(clientKey(request));
  return Boolean(entry && Date.now() <= entry.resetAt && entry.count >= FAILED_AUTH_LIMIT);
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
  if (failedAuth.size > 1000) {
    for (const [k, v] of failedAuth) if (now > v.resetAt) failedAuth.delete(k);
  }
}

function corsHeaders(request: Request): HeadersInit {
  const origin = request.headers.get("origin");
  const headers: Record<string, string> = {
    "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "access-control-allow-headers": "Authorization,Content-Type",
    "vary": "Origin"
  };
  if (origin) {
    try {
      if (new URL(origin).host === new URL(request.url).host) {
        headers["access-control-allow-origin"] = origin;
        headers["access-control-allow-credentials"] = "true";
      }
    } catch { /* malformed Origin: no CORS grant */ }
  }
  return headers;
}

function withCookie(response: Response, cookie: string): Response {
  const headers = new Headers(response.headers);
  headers.append("set-cookie", cookie);
  return new Response(response.body, { status: response.status, headers });
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Sending abuse limits are admin-configurable (see settings.ts); counts are
// taken from sent_emails so a compromised account cannot burn the Resend
// quota or the domain's reputation. Checked before the provider call.
/** Start of today in Asia/Shanghai (UTC+8, no DST) as an ISO string. */
function startOfTodayShanghai(): string {
  const shanghai = new Date(Date.now() + 8 * 60 * 60 * 1000);
  const midnightUtc = Date.UTC(
    shanghai.getUTCFullYear(), shanghai.getUTCMonth(), shanghai.getUTCDate()
  );
  return new Date(midnightUtc - 8 * 60 * 60 * 1000).toISOString();
}

function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}
function parseRecipients(value: unknown): string[] {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[,;]/) : [];
  return [...new Set(list.map((v) => normalizeEmail(v)).filter(Boolean))];
}

function safeDecode(value: string): string | null {
  try { return decodeURIComponent(value); } catch { return null; }
}

interface AddressRow {
  id: string;
  address: string;
  enabled: number;
  note: string | null;
  created_at: string;
  owner_user_id: string | null;
  display_name: string | null;
  forward_to: string | null;
  routing_rule_id: string | null;
  routing_status: string;
  routing_error: string | null;
  updated_at: string | null;
  owner_username?: string | null;
}

const ADDRESS_SELECT = `SELECT a.*, u.username AS owner_username
  FROM email_addresses a LEFT JOIN users u ON u.id = a.owner_user_id`;

/** SQL fragment restricting emails to what the principal may see. Admin: all. */
function mailScope(principal: Principal): { clause: string; values: unknown[] } {
  if (principal.role === "admin") return { clause: "1 = 1", values: [] };
  return {
    clause: `lower(envelope_to) IN
      (SELECT lower(address) FROM email_addresses WHERE owner_user_id = ?)`,
    values: [principal.userId]
  };
}

async function canAccessEmail(
  env: Env, principal: Principal, envelopeTo: string
): Promise<boolean> {
  if (principal.role === "admin") return true;
  const row = await env.DB.prepare(
    "SELECT id FROM email_addresses WHERE lower(address) = lower(?) AND owner_user_id = ?"
  ).bind(envelopeTo, principal.userId).first();
  return Boolean(row);
}

async function getAddress(env: Env, id: string): Promise<AddressRow | null> {
  return env.DB.prepare(`${ADDRESS_SELECT} WHERE a.id = ?`)
    .bind(id).first<AddressRow>();
}

async function applyRoutingSync(env: Env, address: AddressRow): Promise<AddressRow> {
  const result = await syncRoutingRule(
    env, address.address, Boolean(address.enabled), address.routing_rule_id
  );
  await env.DB.prepare(
    `UPDATE email_addresses SET routing_rule_id = ?, routing_status = ?,
     routing_error = ?, updated_at = ? WHERE id = ?`
  ).bind(result.ruleId, result.status, result.error, new Date().toISOString(), address.id).run();
  return (await getAddress(env, address.id)) || address;
}

/** Returns an error message when a sending limit is hit, else null. */
async function checkSendRateLimit(
  env: Env, principal: Principal, fromAddress: string, limits: SystemSettings
): Promise<string | null> {
  const now = Date.now();
  const hourAgo = new Date(now - 60 * 60 * 1000).toISOString();
  const dayAgo = new Date(now - 24 * 60 * 60 * 1000).toISOString();
  const count = async (clause: string, value: string, since: string) => {
    const row = await env.DB.prepare(
      `SELECT COUNT(*) AS count FROM sent_emails WHERE ${clause} AND created_at >= ?`
    ).bind(value, since).first<{ count: number }>();
    return row?.count || 0;
  };
  if (principal.userId) {
    if (await count("user_id = ?", principal.userId, hourAgo) >= limits.send_user_hourly) {
      return `发送过于频繁：每小时最多发送 ${limits.send_user_hourly} 封，请稍后再试`;
    }
    if (await count("user_id = ?", principal.userId, dayAgo) >= limits.send_user_daily) {
      return `已达每日发送上限（${limits.send_user_daily} 封），请明天再试`;
    }
  }
  if (await count("lower(from_address) = lower(?)", fromAddress, hourAgo) >= limits.send_from_hourly) {
    return `该发件地址发送过于频繁：每小时最多发送 ${limits.send_from_hourly} 封，请稍后再试`;
  }
  if (await count("lower(from_address) = lower(?)", fromAddress, dayAgo) >= limits.send_from_daily) {
    return `该发件地址已达每日发送上限（${limits.send_from_daily} 封），请明天再试`;
  }
  return null;
}

/** CSRF guard for cookie-authenticated state-changing requests.
 *  Bearer-token API calls are not ambient credentials and are exempt. */
function csrfBlocked(request: Request): boolean {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return false;
  if (/^Bearer\s+/i.test(request.headers.get("authorization") || "")) return false;
  const site = request.headers.get("sec-fetch-site");
  if (site && !["same-origin", "same-site", "none"].includes(site)) return true;
  const origin = request.headers.get("origin");
  if (origin) {
    try { return new URL(origin).host !== new URL(request.url).host; }
    catch { return true; }
  }
  // Browsers always send Origin on fetch POST/PUT/DELETE; absence with a
  // cookie means a non-browser client, which should use Bearer instead.
  return Boolean(request.headers.get("cookie"));
}

export async function handleApi(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  }
  if (path === "/api/health") return json({ ok: true, app: env.APP_NAME || "Email Manager" });

  if (path === "/api/settings/public" && request.method === "GET") {
    const all = await getSettings(env);
    const pub: Record<string, unknown> = {};
    for (const key of PUBLIC_SETTING_KEYS) pub[key] = all[key];
    return json({ settings: pub });
  }

  if (csrfBlocked(request)) return json({ error: "跨站请求已被拒绝" }, 403);

  try {
    // ---- Auth endpoints (no session required) ----
    if (path === "/api/auth/me" && request.method === "GET") {
      const principal = await getPrincipal(request, env);
      return json({
        authenticated: Boolean(principal),
        bootstrapRequired: await bootstrapRequired(env),
        user: principal ? {
          id: principal.userId, username: principal.username,
          display_name: principal.displayName, role: principal.role,
          kind: principal.kind
        } : null,
        features: {
          sendConfigured: Boolean(env.RESEND_API_KEY),
          routingSyncConfigured: Boolean(env.CF_API_TOKEN && env.CF_ZONE_ID)
        }
      });
    }

    if (path === "/api/auth/bootstrap" && request.method === "POST") {
      if (isAuthRateLimited(request)) return json({ error: "尝试次数过多，请稍后再试" }, 429);
      if (!(await bootstrapRequired(env))) {
        return json({ error: "管理员账户已创建，不能重复初始化" }, 409);
      }
      const body = await request.json() as {
        adminToken?: string; username?: string; password?: string; displayName?: string;
      };
      if (!body.adminToken || !env.ADMIN_TOKEN ||
          !(await timingSafeEqual(body.adminToken, env.ADMIN_TOKEN))) {
        recordFailedAuth(request);
        return json({ error: "管理员令牌不正确" }, 401);
      }
      const username = (body.username || "").trim();
      if (!validateUsername(username)) {
        return json({ error: "用户名需为 3-32 位字母、数字、_ . -" }, 400);
      }
      if (!body.password || !validatePassword(body.password)) {
        return json({ error: "密码至少 8 位" }, 400);
      }
      const { hash, salt } = await hashPassword(body.password);
      const id = getId();
      const now = new Date().toISOString();
      await env.DB.prepare(
        `INSERT INTO users (id, username, display_name, password_hash, password_salt,
         role, enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'admin', 1, ?, ?)`
      ).bind(id, username, (body.displayName || "").slice(0, 100) || null, hash, salt, now, now).run();
      await writeLog(env.DB, "user.bootstrap", id, username);
      const cookie = await createSession(request, env, id);
      return withCookie(json({
        ok: true,
        user: { id, username, display_name: body.displayName || null, role: "admin" }
      }, 201), cookie);
    }

    if (path === "/api/auth/login" && request.method === "POST") {
      if (isAuthRateLimited(request)) return json({ error: "尝试次数过多，请稍后再试" }, 429);
      const body = await request.json() as { username?: string; password?: string };
      const user = await env.DB.prepare(
        "SELECT * FROM users WHERE username = ? COLLATE NOCASE"
      ).bind((body.username || "").trim()).first<UserRow>();
      if (!user || !user.enabled || !body.password ||
          !(await verifyPassword(user, body.password))) {
        recordFailedAuth(request);
        return json({ error: "用户名或密码不正确" }, 401);
      }
      const cookie = await createSession(request, env, user.id);
      return withCookie(json({ ok: true, user: publicUser(user) }), cookie);
    }

    if (path === "/api/auth/admin-token" && request.method === "POST") {
      if (isAuthRateLimited(request)) return json({ error: "尝试次数过多，请稍后再试" }, 429);
      const body = await request.json() as { adminToken?: string };
      if (!body.adminToken || !env.ADMIN_TOKEN ||
          !(await timingSafeEqual(body.adminToken, env.ADMIN_TOKEN))) {
        recordFailedAuth(request);
        return json({ error: "管理员令牌不正确" }, 401);
      }
      const cookie = await createAdminSession(request, env);
      return withCookie(json({ ok: true }), cookie);
    }

    if (path === "/api/auth/logout" && request.method === "POST") {
      const cookie = await destroySession(request, env);
      return withCookie(json({ ok: true }), cookie);
    }

    // ---- Everything below requires a session or ADMIN_TOKEN ----
    const principal = await getPrincipal(request, env);
    if (!principal) {
      if (isAuthRateLimited(request)) return json({ error: "尝试次数过多，请稍后再试" }, 429);
      recordFailedAuth(request);
      return json({ error: "Unauthorized" }, 401);
    }
    // ---- Self-service password change (account users only) ----
    if (path === "/api/auth/change-password" && request.method === "POST") {
      if (principal.kind !== "user" || !principal.userId) {
        return json({ error: "令牌登录没有账户密码，请先创建管理员账户后再修改" }, 400);
      }
      const body = await request.json().catch(() => ({})) as {
        currentPassword?: unknown; newPassword?: unknown;
      };
      if (typeof body.currentPassword !== "string" || typeof body.newPassword !== "string" ||
          !validatePassword(body.newPassword)) {
        return json({ error: "新密码至少 8 位" }, 400);
      }
      const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?")
        .bind(principal.userId).first<UserRow>();
      if (!user || !user.enabled ||
          !(await verifyPassword(user, body.currentPassword))) {
        return json({ error: "当前密码不正确" }, 401);
      }
      const { hash, salt } = await hashPassword(body.newPassword);
      await env.DB.prepare(
        "UPDATE users SET password_hash = ?, password_salt = ?, updated_at = ? WHERE id = ?"
      ).bind(hash, salt, new Date().toISOString(), user.id).run();
      await deleteOtherSessions(request, env, user.id);
      await writeLog(env.DB, "user.change_password", user.id, user.username);
      return json({ ok: true });
    }

    const isAdmin = principal.role === "admin";
    const requireAdmin = () => isAdmin ? null : json({ error: "需要管理员权限" }, 403);

    // ---- System settings (admin only) ----
    if (path === "/api/settings" && request.method === "GET") {
      const denied = requireAdmin(); if (denied) return denied;
      return json({ settings: await getSettings(env) });
    }
    if (path === "/api/settings" && request.method === "PUT") {
      const denied = requireAdmin(); if (denied) return denied;
      const body = await request.json() as { settings?: Record<string, unknown> };
      if (!body.settings || typeof body.settings !== "object") {
        return json({ error: "请求格式不正确" }, 400);
      }
      const result = await saveSettings(env, body.settings);
      if ("error" in result) return json({ error: result.error }, 400);
      return json({ ok: true, settings: result.settings });
    }

    // ---- Rejected recipient addresses (admin) ----
    if (path === "/api/rejected-addresses" && request.method === "GET") {
      const denied = requireAdmin(); if (denied) return denied;
      const rows = await env.DB.prepare(
        "SELECT id, address, reason, created_at FROM rejected_addresses ORDER BY created_at DESC"
      ).all();
      return json({ rejected: rows.results || [] });
    }
    if (path === "/api/rejected-addresses" && request.method === "POST") {
      const denied = requireAdmin(); if (denied) return denied;
      const body = await request.json() as { address?: string; reason?: string };
      const address = normalizeEmail(body.address);
      if (!EMAIL_RE.test(address)) return json({ error: "邮箱地址格式不正确" }, 400);
      await env.DB.prepare(
        `INSERT INTO rejected_addresses (id, address, reason, created_at) VALUES (?, ?, ?, ?)
         ON CONFLICT(address) DO UPDATE SET reason = excluded.reason`
      ).bind(getId(), address,
        typeof body.reason === "string" ? body.reason.slice(0, 200) || null : null,
        new Date().toISOString()).run();
      await writeLog(env.DB, "address.reject", null, address);
      return json({ ok: true }, 201);
    }
    const rejectedMatch = path.match(/^\/api\/rejected-addresses\/([0-9a-f-]+)$/i);
    if (rejectedMatch && request.method === "DELETE") {
      const denied = requireAdmin(); if (denied) return denied;
      await env.DB.prepare("DELETE FROM rejected_addresses WHERE id = ?")
        .bind(rejectedMatch[1]).run();
      return json({ ok: true });
    }

    // ---- Users (admin manages ALL accounts) ----
    if (path === "/api/users" && request.method === "GET") {
      const denied = requireAdmin(); if (denied) return denied;
      const rows = await env.DB.prepare(
        `SELECT u.*, COUNT(a.id) AS address_count
         FROM users u LEFT JOIN email_addresses a ON a.owner_user_id = u.id
         GROUP BY u.id ORDER BY u.created_at`
      ).all<UserRow & { address_count: number }>();
      return json({
        users: (rows.results || []).map((u) => ({ ...publicUser(u), address_count: u.address_count }))
      });
    }

    if (path === "/api/users" && request.method === "POST") {
      const denied = requireAdmin(); if (denied) return denied;
      const body = await request.json() as {
        username?: string; password?: string; displayName?: string; role?: string;
      };
      const username = (body.username || "").trim();
      if (!validateUsername(username)) return json({ error: "用户名需为 3-32 位字母、数字、_ . -" }, 400);
      if (!body.password || !validatePassword(body.password)) return json({ error: "密码至少 8 位" }, 400);
      const role = body.role === "admin" ? "admin" : "user";
      const existing = await env.DB.prepare(
        "SELECT id FROM users WHERE username = ? COLLATE NOCASE"
      ).bind(username).first();
      if (existing) return json({ error: "用户名已存在" }, 409);
      const { hash, salt } = await hashPassword(body.password);
      const id = getId();
      const now = new Date().toISOString();
      await env.DB.prepare(
        `INSERT INTO users (id, username, display_name, password_hash, password_salt,
         role, enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`
      ).bind(id, username, (body.displayName || "").slice(0, 100) || null, hash, salt, role, now, now).run();
      await writeLog(env.DB, "user.create", id, `${username} (${role})`);
      const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?")
        .bind(id).first<UserRow>();
      return json({ ok: true, user: user ? publicUser(user) : null }, 201);
    }

    const userMatch = path.match(/^\/api\/users\/([0-9a-f-]+)$/i);
    if (userMatch && request.method === "PATCH") {
      const denied = requireAdmin(); if (denied) return denied;
      const target = await env.DB.prepare("SELECT * FROM users WHERE id = ?")
        .bind(userMatch[1]).first<UserRow>();
      if (!target) return json({ error: "用户不存在" }, 404);
      const body = await request.json() as {
        displayName?: string; role?: string; enabled?: boolean; password?: string;
      };
      const role = body.role === "admin" || body.role === "user" ? body.role : target.role;
      const enabled = typeof body.enabled === "boolean" ? (body.enabled ? 1 : 0) : target.enabled;
      if (target.role === "admin" && (role !== "admin" || !enabled)) {
        const admins = await env.DB.prepare(
          "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND enabled = 1"
        ).first<{ count: number }>();
        if ((admins?.count || 0) <= 1) return json({ error: "不能停用或降级最后一个管理员" }, 400);
      }
      let hash = target.password_hash;
      let salt = target.password_salt;
      if (body.password) {
        if (!validatePassword(body.password)) return json({ error: "密码至少 8 位" }, 400);
        ({ hash, salt } = await hashPassword(body.password));
        // Password reset invalidates existing sessions for that user.
        await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(target.id).run();
      }
      await env.DB.prepare(
        `UPDATE users SET display_name = ?, role = ?, enabled = ?,
         password_hash = ?, password_salt = ?, updated_at = ? WHERE id = ?`
      ).bind(
        body.displayName !== undefined ? body.displayName.slice(0, 100) || null : target.display_name,
        role, enabled, hash, salt, new Date().toISOString(), target.id
      ).run();
      if (!enabled) {
        await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(target.id).run();
      }
      await writeLog(env.DB, "user.update", target.id, target.username);
      const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?")
        .bind(target.id).first<UserRow>();
      return json({ ok: true, user: user ? publicUser(user) : null });
    }

    if (userMatch && request.method === "DELETE") {
      const denied = requireAdmin(); if (denied) return denied;
      const target = await env.DB.prepare("SELECT * FROM users WHERE id = ?")
        .bind(userMatch[1]).first<UserRow>();
      if (!target) return json({ error: "用户不存在" }, 404);
      if (principal.userId === target.id) return json({ error: "不能删除当前登录账户" }, 400);
      if (target.role === "admin") {
        const admins = await env.DB.prepare(
          "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND enabled = 1"
        ).first<{ count: number }>();
        if ((admins?.count || 0) <= 1) return json({ error: "不能删除最后一个管理员" }, 400);
      }
      // Addresses and mail are kept; they become unassigned (admin-visible).
      await env.DB.batch([
        env.DB.prepare("UPDATE email_addresses SET owner_user_id = NULL WHERE owner_user_id = ?").bind(target.id),
        env.DB.prepare("UPDATE sent_emails SET user_id = NULL WHERE user_id = ?").bind(target.id),
        env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(target.id),
        env.DB.prepare("DELETE FROM users WHERE id = ?").bind(target.id)
      ]);
      await writeLog(env.DB, "user.delete", target.id, target.username);
      return json({ ok: true });
    }

    // ---- Mailbox addresses (admin sees/manages all; user sees own) ----
    if (path === "/api/addresses" && request.method === "GET") {
      const rows = isAdmin
        ? await env.DB.prepare(`${ADDRESS_SELECT} ORDER BY a.address`).all<AddressRow>()
        : await env.DB.prepare(`${ADDRESS_SELECT} WHERE a.owner_user_id = ? ORDER BY a.address`)
            .bind(principal.userId).all<AddressRow>();
      const list = rows.results || [];
      // Ordinary users only need their own addresses; forwarding targets,
      // internal notes and routing state are admin-only details.
      return json({ addresses: isAdmin ? list : list.map((a) => ({
        id: a.id, address: a.address, display_name: a.display_name,
        enabled: a.enabled, owner_user_id: a.owner_user_id,
      })) });
    }

    if (path === "/api/addresses" && request.method === "POST") {
      const denied = requireAdmin(); if (denied) return denied;
      const body = await request.json() as {
        address?: string; note?: string; displayName?: string;
        ownerUserId?: string | null; forwardTo?: string | null;
      };
      const address = normalizeEmail(body.address);
      if (!EMAIL_RE.test(address)) return json({ error: "邮箱地址格式不正确" }, 400);
      const forwardTo = body.forwardTo ? normalizeEmail(body.forwardTo) : null;
      if (forwardTo && !EMAIL_RE.test(forwardTo)) return json({ error: "转发地址格式不正确" }, 400);
      if (forwardTo === address) return json({ error: "不能转发给自己" }, 400);
      if (body.ownerUserId) {
        const owner = await env.DB.prepare("SELECT id FROM users WHERE id = ?")
          .bind(body.ownerUserId).first();
        if (!owner) return json({ error: "所属用户不存在" }, 400);
      }
      const existing = await env.DB.prepare(
        "SELECT id FROM email_addresses WHERE lower(address) = ?"
      ).bind(address).first();
      if (existing) return json({ error: "该邮箱地址已存在" }, 409);
      const id = getId();
      const now = new Date().toISOString();
      await env.DB.prepare(
        `INSERT INTO email_addresses
         (id, address, enabled, note, created_at, owner_user_id, display_name,
          forward_to, routing_status, updated_at)
         VALUES (?, ?, 1, ?, ?, ?, ?, ?, 'manual', ?)`
      ).bind(
        id, address, (body.note || "").slice(0, 200) || null, now,
        body.ownerUserId || null, (body.displayName || "").slice(0, 100) || null,
        forwardTo, now
      ).run();
      await env.DB.prepare("DELETE FROM rejected_addresses WHERE lower(address) = ?")
        .bind(address).run().catch(() => {});
      await writeLog(env.DB, "address.create", id, address);
      const created = await getAddress(env, id);
      const synced = created ? await applyRoutingSync(env, created) : null;
      return json({ ok: true, address: synced }, 201);
    }

    // Single path segment, not just UUIDs: backfilled auto addresses once
    // had ids like "auto-test@example.com" and must stay manageable.
    const addressMatch = path.match(/^\/api\/addresses\/([^/]+)$/);
    const addressId = addressMatch ? safeDecode(addressMatch[1]) : null;
    if (addressMatch && request.method === "PATCH") {
      const denied = requireAdmin(); if (denied) return denied;
      const target = addressId ? await getAddress(env, addressId) : null;
      if (!target) return json({ error: "邮箱地址不存在" }, 404);
      const body = await request.json() as {
        note?: string; displayName?: string | null; ownerUserId?: string | null;
        forwardTo?: string | null; enabled?: boolean;
      };
      const forwardTo = body.forwardTo !== undefined
        ? (body.forwardTo ? normalizeEmail(body.forwardTo) : null)
        : target.forward_to;
      if (forwardTo && !EMAIL_RE.test(forwardTo)) return json({ error: "转发地址格式不正确" }, 400);
      if (forwardTo === target.address.toLowerCase()) return json({ error: "不能转发给自己" }, 400);
      const ownerUserId = body.ownerUserId !== undefined ? body.ownerUserId : target.owner_user_id;
      if (ownerUserId) {
        const owner = await env.DB.prepare("SELECT id FROM users WHERE id = ?")
          .bind(ownerUserId).first();
        if (!owner) return json({ error: "所属用户不存在" }, 400);
      }
      const enabled = typeof body.enabled === "boolean" ? (body.enabled ? 1 : 0) : target.enabled;
      await env.DB.prepare(
        `UPDATE email_addresses SET note = ?, display_name = ?, owner_user_id = ?,
         forward_to = ?, enabled = ?, updated_at = ? WHERE id = ?`
      ).bind(
        body.note !== undefined ? body.note.slice(0, 200) || null : target.note,
        body.displayName !== undefined ? (body.displayName || "").slice(0, 100) || null : target.display_name,
        ownerUserId, forwardTo, enabled, new Date().toISOString(), target.id
      ).run();
      await writeLog(env.DB, "address.update", target.id, target.address);
      const updated = await getAddress(env, target.id);
      const synced = updated ? await applyRoutingSync(env, updated) : null;
      return json({ ok: true, address: synced });
    }

    if (addressMatch && request.method === "DELETE") {
      const denied = requireAdmin(); if (denied) return denied;
      const target = addressId ? await getAddress(env, addressId) : null;
      if (!target) return json({ error: "邮箱地址不存在" }, 404);
      const result = await deleteRoutingRule(env, target.address, target.routing_rule_id);
      if (result.status === "error") {
        return json({
          error: `Cloudflare 路由规则删除失败，未删除本地地址：${result.error}`
        }, 502);
      }
      await env.DB.prepare("DELETE FROM email_addresses WHERE id = ?").bind(target.id).run();
      if (url.searchParams.get("reject") === "1") {
        await env.DB.prepare(
          `INSERT INTO rejected_addresses (id, address, reason, created_at) VALUES (?, ?, ?, ?)
           ON CONFLICT(address) DO NOTHING`
        ).bind(getId(), target.address.toLowerCase(), "删除地址时加入拒收名单",
          new Date().toISOString()).run().catch(() => {});
      }
      await writeLog(env.DB, "address.delete", target.id, target.address);
      return json({
        ok: true,
        routingStatus: result.status,
        warning: result.status === "manual"
          ? "本地地址已删除；如曾手动创建 Email Routing 规则，请在 Cloudflare 中一并删除。"
          : null
      });
    }

    // ---- Stats & inbound mail (admin: all mail; user: own addresses) ----
    if (path === "/api/stats" && request.method === "GET") {
      const scope = mailScope(principal);
      const mailbox = normalizeEmail(url.searchParams.get("mailbox") || "");
      const clauses = [scope.clause];
      const values = [...scope.values];
      if (mailbox) { clauses.push("lower(envelope_to) = ?"); values.push(mailbox); }
      const where = clauses.join(" AND ");
      const [total, unread, today] = await Promise.all([
        env.DB.prepare(`SELECT COUNT(*) AS count FROM emails WHERE ${where} AND status != 'trashed'`)
          .bind(...values).first<{ count: number }>(),
        env.DB.prepare(`SELECT COUNT(*) AS count FROM emails WHERE ${where} AND status = 'unread'`)
          .bind(...values).first<{ count: number }>(),
        env.DB.prepare(`SELECT COUNT(*) AS count FROM emails WHERE ${where} AND status != 'trashed' AND received_at >= ?`)
          .bind(...values, startOfTodayShanghai())
          .first<{ count: number }>()
      ]);
      return json({ total: total?.count || 0, unread: unread?.count || 0, today: today?.count || 0 });
    }

    if (path === "/api/emails" && request.method === "GET") {
      if (ctx) ctx.waitUntil(purgeExpiredTrash(env).catch(() => {}));
      const q = (url.searchParams.get("q") || "").trim().slice(0, 200);
      const status = url.searchParams.get("status");
      const mailbox = normalizeEmail(url.searchParams.get("mailbox") || "");
      const limit = parseLimit(url.searchParams.get("limit"));
      const cursor = url.searchParams.get("before");
      const scope = mailScope(principal);
      const clauses = [scope.clause];
      const values: unknown[] = [...scope.values];
      if (mailbox) { clauses.push("lower(envelope_to) = ?"); values.push(mailbox); }
      if (q) {
        clauses.push(
          "(subject LIKE ? ESCAPE '\\' OR envelope_from LIKE ? ESCAPE '\\' " +
          "OR envelope_to LIKE ? ESCAPE '\\' OR text_body LIKE ? ESCAPE '\\')"
        );
        const term = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
        values.push(term, term, term, term);
      }
      if (status && ["unread", "read", "archived", "spam", "trashed"].includes(status)) {
        clauses.push("status = ?");
        values.push(status);
      } else {
        clauses.push("status NOT IN ('trashed', 'spam')");
      }
      if (cursor) {
        const sep = cursor.indexOf("|");
        if (sep > 0) {
          const cursorTime = cursor.slice(0, sep);
          const cursorId = cursor.slice(sep + 1);
          clauses.push("(received_at < ? OR (received_at = ? AND id < ?))");
          values.push(cursorTime, cursorTime, cursorId);
        } else {
          clauses.push("received_at < ?");
          values.push(cursor);
        }
      }
      const result = await env.DB.prepare(
        `SELECT id, message_id, envelope_from, envelope_to, header_from, subject,
          received_at, message_date, status, processing_status, size_bytes
         FROM emails WHERE ${clauses.join(" AND ")}
         ORDER BY received_at DESC, id DESC LIMIT ?`
      ).bind(...values, limit).all();
      const emails = (result.results || []) as Array<{ received_at: string; id: string }>;
      const last = emails[emails.length - 1];
      return json({
        emails,
        nextCursor: emails.length === limit && last ? `${last.received_at}|${last.id}` : null
      });
    }


    if (path === "/api/emails/batch" && request.method === "POST") {
      const body = await request.json().catch(() => null) as
        { ids?: unknown; action?: unknown; target?: unknown } | null;
      const actions = ["read", "unread", "archived", "spam", "delete", "move", "restore", "purge"];
      if (!body || !Array.isArray(body.ids) || typeof body.action !== "string" ||
          !actions.includes(body.action)) {
        return json({ error: "Invalid batch request" }, 400);
      }
      const ids = [...new Set(body.ids.filter(
        (id): id is string => typeof id === "string" && id.length > 0))];
      if (!ids.length || ids.length > 200) {
        return json({ error: "ids must contain 1-200 emails" }, 400);
      }
      const action = body.action;
      let target = "";
      if (action === "move") {
        target = normalizeEmail(body.target);
        const row = target ? await env.DB.prepare(
          "SELECT owner_user_id FROM email_addresses WHERE lower(address) = ?"
        ).bind(target).first<{ owner_user_id: string | null }>() : null;
        if (!row || (principal.role !== "admin" && row.owner_user_id !== principal.userId)) {
          return json({ error: "目标地址不存在或无权转移到该地址" }, 400);
        }
      }
      let done = 0, skipped = 0, conflicts = 0;
      for (const id of ids) {
        const email = await env.DB.prepare(
          "SELECT id, envelope_to, subject, raw_key, status FROM emails WHERE id = ?"
        ).bind(id).first<{ id: string; envelope_to: string; subject: string | null; raw_key: string | null; status: string }>();
        if (!email || !(await canAccessEmail(env, principal, email.envelope_to))) {
          skipped++; continue;
        }
        if (action === "purge" || (action === "delete" && email.status === "trashed")) {
          if (email.status !== "trashed") { skipped++; continue; }
          await purgeEmail(env, id, email.raw_key);
        } else if (action === "delete") {
          await env.DB.prepare(
            "UPDATE emails SET status = 'trashed', deleted_at = ? WHERE id = ?"
          ).bind(new Date().toISOString(), id).run();
        } else if (action === "restore") {
          if (email.status !== "trashed") { skipped++; continue; }
          await env.DB.prepare(
            "UPDATE emails SET status = 'read', deleted_at = NULL WHERE id = ?"
          ).bind(id).run();
        } else if (action === "move") {
          try {
            await env.DB.prepare("UPDATE emails SET envelope_to = ? WHERE id = ?")
              .bind(target, id).run();
          } catch (error) {
            // Target already holds a copy with the same Message-ID:
            // count as conflict and keep processing the rest.
            if (String(error).includes("UNIQUE constraint")) {
              conflicts++; skipped++; continue;
            }
            throw error;
          }
        } else {
          await env.DB.prepare("UPDATE emails SET status = ? WHERE id = ?")
            .bind(action, id).run();
        }
        done++;
      }
      await writeLog(env.DB, `email.batch.${action}`, null,
        `done=${done} skipped=${skipped} conflicts=${conflicts}${action === "move" ? ` target=${target}` : ""}`);
      return json({ ok: true, done, skipped, conflicts });
    }

    const detailMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)$/i);
    if (detailMatch && request.method === "GET") {
      const email = await env.DB.prepare("SELECT * FROM emails WHERE id = ?")
        .bind(detailMatch[1]).first<EmailRecord>();
      if (!email || !(await canAccessEmail(env, principal, email.envelope_to))) {
        return json({ error: "Not found" }, 404);
      }
      const attachments = await env.DB.prepare(
        "SELECT id, filename, content_type, size_bytes, inline_content_id FROM attachments WHERE email_id = ?"
      ).bind(email.id).all();
      return json({ email, attachments: attachments.results || [] });
    }

    const restoreMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)\/restore$/i);
    if (restoreMatch && request.method === "POST") {
      const email = await env.DB.prepare("SELECT envelope_to, status FROM emails WHERE id = ?")
        .bind(restoreMatch[1]).first<{ envelope_to: string; status: string }>();
      if (!email || !(await canAccessEmail(env, principal, email.envelope_to))) {
        return json({ error: "Not found" }, 404);
      }
      if (email.status !== "trashed") return json({ error: "邮件不在回收站" }, 400);
      await env.DB.prepare(
        "UPDATE emails SET status = 'read', deleted_at = NULL WHERE id = ?"
      ).bind(restoreMatch[1]).run();
      await writeLog(env.DB, "email.restore", restoreMatch[1], null);
      return json({ ok: true });
    }

    if (detailMatch && request.method === "DELETE") {
      const email = await env.DB.prepare("SELECT * FROM emails WHERE id = ?")
        .bind(detailMatch[1]).first<EmailRecord>();
      if (!email || !(await canAccessEmail(env, principal, email.envelope_to))) {
        return json({ error: "Not found" }, 404);
      }
      if (email.status === "trashed") {
        // Already in trash: permanent delete (R2 first, then D1 rows).
        await purgeEmail(env, email.id, email.raw_key);
        await writeLog(env.DB, "email.purge", email.id, email.subject);
        return json({ ok: true, purged: true });
      }
      await env.DB.prepare(
        "UPDATE emails SET status = 'trashed', deleted_at = ? WHERE id = ?"
      ).bind(new Date().toISOString(), email.id).run();
      await writeLog(env.DB, "email.delete", email.id, email.subject);
      return json({ ok: true, trashed: true });
    }

    const statusMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)\/status$/i);
    if (statusMatch && request.method === "PATCH") {
      const email = await env.DB.prepare("SELECT envelope_to FROM emails WHERE id = ?")
        .bind(statusMatch[1]).first<{ envelope_to: string }>();
      if (!email || !(await canAccessEmail(env, principal, email.envelope_to))) {
        return json({ error: "Not found" }, 404);
      }
      const body = await request.json() as { status?: string };
      if (!body.status || !["unread", "read", "archived", "spam"].includes(body.status)) {
        return json({ error: "Invalid status" }, 400);
      }
      await env.DB.prepare("UPDATE emails SET status = ?, deleted_at = NULL WHERE id = ?")
        .bind(body.status, statusMatch[1]).run();
      await writeLog(env.DB, "email.status", statusMatch[1], body.status);
      return json({ ok: true });
    }

    const attachmentMatch = path.match(/^\/api\/attachments\/([0-9a-f-]+)$/i);
    if (attachmentMatch && request.method === "GET") {
      const row = await env.DB.prepare(
        `SELECT a.filename, a.content_type, a.r2_key, e.envelope_to
         FROM attachments a JOIN emails e ON e.id = a.email_id WHERE a.id = ?`
      ).bind(attachmentMatch[1]).first<{
        filename: string; content_type: string; r2_key: string; envelope_to: string;
      }>();
      if (!row || !(await canAccessEmail(env, principal, row.envelope_to))) {
        return json({ error: "Not found" }, 404);
      }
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
      const row = await env.DB.prepare(
        "SELECT raw_key, envelope_to FROM emails WHERE id = ?"
      ).bind(rawMatch[1]).first<{ raw_key: string; envelope_to: string }>();
      if (!row || !(await canAccessEmail(env, principal, row.envelope_to))) {
        return json({ error: "Not found" }, 404);
      }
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

    // ---- Send / reply via Resend (admin: any address; user: own only) ----
    if (path === "/api/send" && request.method === "POST") {
      const body = await request.json() as {
        fromAddress?: string; to?: string | string[]; cc?: string | string[];
        subject?: string; text?: string; html?: string; replyToEmailId?: string;
      };
      const fromAddress = normalizeEmail(body.fromAddress);
      const to = parseRecipients(body.to);
      const cc = parseRecipients(body.cc);
      const subject = (body.subject || "").trim().slice(0, 500);
      const text = (body.text || "").slice(0, 200_000);
      const html = (body.html || "").slice(0, 200_000);
      if (!EMAIL_RE.test(fromAddress)) return json({ error: "发件地址不正确" }, 400);
      if (!to.length || to.some((addr) => !EMAIL_RE.test(addr))) {
        return json({ error: "收件人地址不正确" }, 400);
      }
      if (cc.some((addr) => !EMAIL_RE.test(addr))) return json({ error: "抄送地址不正确" }, 400);
      const settings = await getSettings(env);
      if (to.length + cc.length > settings.send_max_recipients) {
        return json({ error: `收件人过多：每封邮件最多 ${settings.send_max_recipients} 个收件人（To+Cc）` }, 429);
      }
      if (!subject) return json({ error: "主题不能为空" }, 400);
      if (!text && !html) return json({ error: "正文不能为空" }, 400);

      const fromRow = await env.DB.prepare(
        `${ADDRESS_SELECT} WHERE lower(a.address) = ?`
      ).bind(fromAddress).first<AddressRow>();
      if (!fromRow) return json({ error: "发件地址未登记，请先在邮箱地址中创建" }, 400);
      if (!fromRow.enabled) return json({ error: "发件地址已停用" }, 400);
      if (!isAdmin && fromRow.owner_user_id !== principal.userId) {
        return json({ error: "只能使用分配给自己的邮箱地址发信" }, 403);
      }

      let inReplyTo: string | null = null;
      if (body.replyToEmailId) {
        const original = await env.DB.prepare(
          "SELECT message_id, envelope_to FROM emails WHERE id = ?"
        ).bind(body.replyToEmailId).first<{ message_id: string | null; envelope_to: string }>();
        if (!original || !(await canAccessEmail(env, principal, original.envelope_to))) {
          return json({ error: "原邮件不存在" }, 404);
        }
        inReplyTo = original.message_id;
      }

      const rateLimited = await checkSendRateLimit(env, principal, fromRow.address, settings);
      if (rateLimited) return json({ error: rateLimited }, 429);

      if (!env.RESEND_API_KEY) {
        return json({
          error: "发信未配置：请先在 Resend 验证域名，并运行 npx wrangler secret put RESEND_API_KEY 设置密钥。"
        }, 503);
      }

      const from = fromRow.display_name
        ? `${fromRow.display_name} <${fromRow.address}>`
        : fromRow.address;
      const sentId = getId();
      const now = new Date().toISOString();
      let providerId: string | null = null;
      let errorMessage: string | null = null;
      try {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "authorization": `Bearer ${env.RESEND_API_KEY}`,
            "content-type": "application/json",
            "idempotency-key": sentId
          },
          body: JSON.stringify({
            from,
            to,
            ...(cc.length ? { cc } : {}),
            subject,
            ...(text ? { text } : {}),
            ...(html ? { html } : {}),
            reply_to: fromRow.address,
            ...(inReplyTo ? { headers: { "In-Reply-To": inReplyTo, "References": inReplyTo } } : {})
          })
        });
        const data = await response.json().catch(() => null) as {
          id?: string; message?: string; name?: string;
        } | null;
        if (!response.ok) {
          errorMessage = data?.message || `Resend HTTP ${response.status}`;
        } else {
          providerId = data?.id || null;
        }
      } catch (error) {
        errorMessage = error instanceof Error ? error.message : "Resend request failed";
      }

      await env.DB.prepare(
        `INSERT INTO sent_emails
         (id, user_id, from_address, to_addresses, cc_addresses, subject, text_body,
          html_body, provider, provider_id, status, error_message,
          in_reply_to_email_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'resend', ?, ?, ?, ?, ?)`
      ).bind(
        sentId, principal.userId, fromRow.address, JSON.stringify(to),
        cc.length ? JSON.stringify(cc) : null, subject, text || null, html || null,
        providerId, errorMessage ? "failed" : "sent", errorMessage,
        body.replyToEmailId || null, now
      ).run();
      await writeLog(env.DB, errorMessage ? "email.send_failed" : "email.send", sentId, subject);
      if (errorMessage) return json({ error: `发送失败：${errorMessage}`, id: sentId }, 502);
      return json({ ok: true, id: sentId, providerId }, 201);
    }

    if (path === "/api/sent" && request.method === "GET") {
      const limit = parseLimit(url.searchParams.get("limit"));
      const mailbox = normalizeEmail(url.searchParams.get("mailbox") || "");
      const clauses: string[] = [];
      const values: unknown[] = [];
      if (!isAdmin) { clauses.push("user_id = ?"); values.push(principal.userId); }
      if (mailbox) { clauses.push("lower(from_address) = ?"); values.push(mailbox); }
      const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
      const rows = await env.DB.prepare(
        `SELECT id, user_id, from_address, to_addresses, cc_addresses, subject,
          text_body, provider, provider_id, status, error_message, created_at
         FROM sent_emails ${where} ORDER BY created_at DESC LIMIT ?`
      ).bind(...values, limit).all();
      return json({ sent: rows.results || [] });
    }

    // ---- Processing rules (admin only; they affect all mail) ----
    if (path === "/api/rules" && request.method === "GET") {
      const denied = requireAdmin(); if (denied) return denied;
      const rows = await env.DB.prepare("SELECT * FROM email_rules ORDER BY created_at DESC").all();
      return json({ rules: rows.results || [] });
    }

    if (path === "/api/rules" && request.method === "POST") {
      const denied = requireAdmin(); if (denied) return denied;
      const body = await request.json() as {
        name?: string; field?: string; operator?: string; value?: string; action?: string;
      };
      const allowed = {
        field: ["from", "to", "subject", "text"],
        operator: ["contains", "equals", "starts_with"],
        action: ["archive", "mark_read", "block"]
      };
      if (!body.name?.trim() || !allowed.field.includes(body.field as never) ||
          !allowed.operator.includes(body.operator as never) ||
          !allowed.action.includes(body.action as never) ||
          !body.value?.trim()) return json({ error: "Invalid rule" }, 400);
      const id = getId();
      await env.DB.prepare(
        `INSERT INTO email_rules (id, name, field, operator, value, action, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(id, body.name.slice(0, 100), body.field, body.operator,
        body.value.slice(0, 300), body.action, new Date().toISOString()).run();
      return json({ ok: true, id }, 201);
    }

    const ruleMatch = path.match(/^\/api\/rules\/([0-9a-f-]+)$/i);
    if (ruleMatch && request.method === "DELETE") {
      const denied = requireAdmin(); if (denied) return denied;
      const result = await env.DB.prepare("DELETE FROM email_rules WHERE id = ?")
        .bind(ruleMatch[1]).run();
      if (!result.meta.changes) return json({ error: "Not found" }, 404);
      return json({ ok: true });
    }

    return json({ error: "Not found" }, 404);
  } catch (error) {
    console.error("API error", error);
    return json({ error: "Internal error" }, 500);
  }
}
