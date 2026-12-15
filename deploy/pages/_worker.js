// src/utils.ts
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}
function getId() {
  return crypto.randomUUID();
}
function parseLimit(value, fallback = 30) {
  if (value === null || value.trim() === "") return fallback;
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(100, Math.max(1, Math.floor(n)));
}
async function writeLog(db, action, targetId, detail) {
  await db.prepare(
    "INSERT INTO activity_logs (id, action, target_id, detail, created_at) VALUES (?, ?, ?, ?, ?)"
  ).bind(getId(), action, targetId, detail, (/* @__PURE__ */ new Date()).toISOString()).run();
}

// src/auth.ts
var SESSION_COOKIE = "session";
var SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1e3;
var PBKDF2_ITERATIONS = 1e5;
function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function base64ToBytes(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
function bytesToBase64Url(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function timingSafeEqual(a, b) {
  const encoder = new TextEncoder();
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
async function derivePassword(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS },
    key,
    256
  );
  return new Uint8Array(bits);
}
async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await derivePassword(password, salt);
  return { hash: bytesToBase64(derived), salt: bytesToBase64(salt) };
}
async function verifyPassword(user, password) {
  const derived = await derivePassword(password, base64ToBytes(user.password_salt));
  return timingSafeEqual(bytesToBase64(derived), user.password_hash);
}
function validateUsername(username) {
  return /^[a-zA-Z0-9_.-]{3,32}$/.test(username);
}
function validatePassword(password) {
  return password.length >= 8 && password.length <= 200;
}
function sessionCookie(request, token, maxAgeSeconds) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSeconds}${secure}`;
}
async function createSession(request, env, userId) {
  const token = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  const now = /* @__PURE__ */ new Date();
  await env.DB.prepare(
    "INSERT INTO sessions (id, token_hash, user_id, expires_at, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(
    getId(),
    await sha256Hex(token),
    userId,
    new Date(now.getTime() + SESSION_TTL_MS).toISOString(),
    now.toISOString(),
    now.toISOString()
  ).run();
  return sessionCookie(request, token, Math.floor(SESSION_TTL_MS / 1e3));
}
function readSessionToken(request) {
  const cookie = request.headers.get("cookie") || "";
  for (const part of cookie.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE) return rest.join("=") || null;
  }
  return null;
}
async function destroySession(request, env) {
  const token = readSessionToken(request);
  if (token) {
    const hash = await sha256Hex(token);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(hash),
      env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(hash)
    ]).catch(async () => {
      await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(hash).run();
    });
  }
  return sessionCookie(request, "", 0);
}
async function createAdminSession(request, env) {
  const token = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  const now = /* @__PURE__ */ new Date();
  const ttlMs = 12 * 60 * 60 * 1e3;
  await env.DB.prepare(
    "INSERT INTO admin_sessions (id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).bind(
    getId(),
    await sha256Hex(token),
    new Date(now.getTime() + ttlMs).toISOString(),
    now.toISOString()
  ).run();
  return sessionCookie(request, token, Math.floor(ttlMs / 1e3));
}
async function getPrincipal(request, env) {
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (bearer && env.ADMIN_TOKEN && await timingSafeEqual(bearer, env.ADMIN_TOKEN)) {
    return {
      kind: "admin-token",
      userId: null,
      username: "admin",
      displayName: "\u7BA1\u7406\u5458 (ADMIN_TOKEN)",
      role: "admin"
    };
  }
  const token = readSessionToken(request);
  if (!token) return null;
  const adminSession = await env.DB.prepare(
    "SELECT expires_at FROM admin_sessions WHERE token_hash = ?"
  ).bind(await sha256Hex(token)).first().catch(() => null);
  if (adminSession && new Date(adminSession.expires_at).getTime() > Date.now()) {
    return {
      kind: "admin-token",
      userId: null,
      username: "admin",
      displayName: "\u7BA1\u7406\u5458 (ADMIN_TOKEN)",
      role: "admin"
    };
  }
  const row = await env.DB.prepare(
    `SELECT u.id, u.username, u.display_name, u.role, u.enabled, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?`
  ).bind(await sha256Hex(token)).first();
  if (!row || !row.enabled || new Date(row.expires_at).getTime() <= Date.now()) return null;
  return {
    kind: "user",
    userId: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role
  };
}
async function bootstrapRequired(env) {
  const row = await env.DB.prepare("SELECT COUNT(*) AS count FROM users").first();
  return !row || row.count === 0;
}
function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    display_name: user.display_name,
    role: user.role,
    enabled: user.enabled,
    created_at: user.created_at,
    updated_at: user.updated_at
  };
}

// src/cloudflare.ts
var MANUAL_MESSAGE = "\u672A\u914D\u7F6E CF_API_TOKEN / CF_ZONE_ID\uFF1A\u5730\u5740\u5DF2\u4FDD\u5B58\u5728\u672C\u5730\uFF0C\u8BF7\u5728 Cloudflare Email Routing \u4E2D\u624B\u52A8\u521B\u5EFA Send to a Worker \u89C4\u5219\u3002";
function configured(env) {
  return Boolean(env.CF_API_TOKEN && env.CF_ZONE_ID);
}
async function cfFetch(env, path, init = {}) {
  const response = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...init,
    headers: {
      "authorization": `Bearer ${env.CF_API_TOKEN}`,
      "content-type": "application/json",
      ...init.headers || {}
    }
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) {
    const message = data?.errors?.map((e) => e.message).filter(Boolean).join("; ") || `Cloudflare API HTTP ${response.status}`;
    throw new Error(message);
  }
  return data.result;
}
async function findRuleId(env, address) {
  for (let page = 1; page <= 20; page++) {
    const rules = await cfFetch(
      env,
      `/zones/${env.CF_ZONE_ID}/email/routing/rules?page=${page}&per_page=50`
    );
    if (!Array.isArray(rules) || rules.length === 0) return null;
    const found = rules.find(
      (rule) => (rule.matchers || []).some(
        (m) => m.type === "literal" && m.field === "to" && (m.value || "").toLowerCase() === address.toLowerCase()
      )
    );
    if (found) return found.id;
    if (rules.length < 50) return null;
  }
  return null;
}
async function syncRoutingRule(env, address, enabled, knownRuleId) {
  if (!configured(env)) {
    return { status: "manual", ruleId: knownRuleId, error: MANUAL_MESSAGE };
  }
  try {
    const body = {
      name: `webmail:${address}`,
      enabled,
      matchers: [{ type: "literal", field: "to", value: address }],
      actions: [{ type: "worker", value: [env.WORKER_NAME || "cloudflare-worker-email"] }]
    };
    const ruleId = knownRuleId || await findRuleId(env, address);
    if (ruleId) {
      await cfFetch(env, `/zones/${env.CF_ZONE_ID}/email/routing/rules/${ruleId}`, {
        method: "PUT",
        body: JSON.stringify(body)
      });
      return { status: "synced", ruleId, error: null };
    }
    const created = await cfFetch(env, `/zones/${env.CF_ZONE_ID}/email/routing/rules`, {
      method: "POST",
      body: JSON.stringify(body)
    });
    return { status: "synced", ruleId: created.id, error: null };
  } catch (error) {
    return {
      status: "error",
      ruleId: knownRuleId,
      error: error instanceof Error ? error.message : "Cloudflare API sync failed"
    };
  }
}
async function deleteRoutingRule(env, address, knownRuleId) {
  if (!configured(env)) {
    return { status: "manual", ruleId: null, error: MANUAL_MESSAGE };
  }
  try {
    const ruleId = knownRuleId || await findRuleId(env, address);
    if (ruleId) {
      await cfFetch(env, `/zones/${env.CF_ZONE_ID}/email/routing/rules/${ruleId}`, {
        method: "DELETE"
      });
    }
    return { status: "synced", ruleId: null, error: null };
  } catch (error) {
    return {
      status: "error",
      ruleId: knownRuleId,
      error: error instanceof Error ? error.message : "Cloudflare API delete failed"
    };
  }
}

// src/settings.ts
var SETTING_DEFAULTS = {
  site_title: "Email Manager",
  default_theme: "linear",
  default_accent: "#5e6ad2",
  default_background: "glow",
  announcement: "",
  send_max_recipients: 50,
  send_user_hourly: 20,
  send_user_daily: 100,
  send_from_hourly: 20,
  send_from_daily: 100,
  auto_register_enabled: true,
  auto_register_daily_cap: 20,
  unknown_recipient_daily_cap: 200,
  default_forward_address: ""
};
var THEMES = ["linear", "midnight", "graphite", "light", "forest", "plum"];
var BACKGROUNDS = ["solid", "gradient", "glow"];
var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
var HEX_RE = /^#[0-9a-f]{6}$/i;
var str = (max, allowEmpty = false) => (value) => {
  if (typeof value !== "string") return { ok: false, error: "\u5FC5\u987B\u662F\u6587\u672C" };
  const v = value.trim();
  if (!allowEmpty && !v) return { ok: false, error: "\u4E0D\u80FD\u4E3A\u7A7A" };
  if (v.length > max) return { ok: false, error: `\u6700\u957F ${max} \u4E2A\u5B57\u7B26` };
  return { ok: true, value: v };
};
var int = (min, max) => (value) => {
  const v = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
  if (!Number.isInteger(v) || v < min || v > max) {
    return { ok: false, error: `\u5FC5\u987B\u662F ${min}-${max} \u7684\u6574\u6570` };
  }
  return { ok: true, value: v };
};
var oneOf = (options) => (value) => typeof value === "string" && options.includes(value) ? { ok: true, value } : { ok: false, error: `\u5FC5\u987B\u662F ${options.join(" / ")} \u4E4B\u4E00` };
var SETTING_VALIDATORS = {
  site_title: str(60),
  default_theme: oneOf(THEMES),
  default_accent: (value) => typeof value === "string" && HEX_RE.test(value.trim()) ? { ok: true, value: value.trim().toLowerCase() } : { ok: false, error: "\u5FC5\u987B\u662F #rrggbb \u989C\u8272" },
  default_background: oneOf(BACKGROUNDS),
  announcement: str(300, true),
  send_max_recipients: int(1, 200),
  send_user_hourly: int(1, 1e3),
  send_user_daily: int(1, 1e4),
  send_from_hourly: int(1, 1e3),
  send_from_daily: int(1, 1e4),
  auto_register_enabled: (value) => typeof value === "boolean" ? { ok: true, value } : { ok: false, error: "\u5FC5\u987B\u662F\u5E03\u5C14\u503C" },
  auto_register_daily_cap: int(0, 1e4),
  unknown_recipient_daily_cap: int(0, 1e5),
  default_forward_address: (value) => {
    if (typeof value !== "string") return { ok: false, error: "\u5FC5\u987B\u662F\u6587\u672C" };
    const v = value.trim().toLowerCase();
    if (v && !EMAIL_RE.test(v)) return { ok: false, error: "\u90AE\u7BB1\u5730\u5740\u4E0D\u6B63\u786E" };
    return { ok: true, value: v };
  }
};
var PUBLIC_SETTING_KEYS = [
  "site_title",
  "default_theme",
  "default_accent",
  "default_background",
  "announcement"
];
async function getSettings(env) {
  const settings = { ...SETTING_DEFAULTS };
  try {
    const rows = await env.DB.prepare("SELECT key, value FROM settings").all();
    for (const row of rows.results || []) {
      if (!(row.key in SETTING_VALIDATORS)) continue;
      try {
        const parsed = JSON.parse(row.value);
        const result = SETTING_VALIDATORS[row.key](parsed);
        if (result.ok) {
          settings[row.key] = result.value;
        }
      } catch {
      }
    }
  } catch {
  }
  return settings;
}
async function saveSettings(env, patch) {
  const entries = [];
  for (const [key, value] of Object.entries(patch)) {
    const validator = SETTING_VALIDATORS[key];
    if (!validator) return { error: `\u672A\u77E5\u914D\u7F6E\u9879\uFF1A${key}` };
    const result = validator(value);
    if (!result.ok) return { error: `${key} ${result.error}` };
    entries.push([key, result.value]);
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  await env.DB.batch(entries.map(([key, value]) => env.DB.prepare(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).bind(key, JSON.stringify(value), now)));
  return { settings: await getSettings(env) };
}

// src/trash.ts
async function purgeEmail(env, id, rawKey) {
  const atts = await env.DB.prepare(
    "SELECT r2_key FROM attachments WHERE email_id = ?"
  ).bind(id).all();
  const keys = [rawKey, ...(atts.results || []).map((a) => a.r2_key)];
  await Promise.all(keys.filter(Boolean).map((key) => env.MAIL_BUCKET.delete(key)));
  await env.DB.batch([
    env.DB.prepare("DELETE FROM attachments WHERE email_id = ?").bind(id),
    env.DB.prepare("DELETE FROM emails WHERE id = ?").bind(id)
  ]);
}
async function purgeExpiredTrash(env) {
  const cutoff = new Date(Date.now() - 30 * 24 * 3600 * 1e3).toISOString();
  const rows = await env.DB.prepare(
    `SELECT id, raw_key FROM emails
     WHERE status = 'trashed' AND deleted_at IS NOT NULL AND deleted_at < ?
     ORDER BY deleted_at ASC LIMIT 100`
  ).bind(cutoff).all();
  let purged = 0;
  for (const row of rows.results || []) {
    try {
      await purgeEmail(env, row.id, row.raw_key);
      purged++;
    } catch (error) {
      console.error("purgeExpiredTrash failed", row.id, error);
    }
  }
  return purged;
}

// src/api.ts
var failedAuth = /* @__PURE__ */ new Map();
var FAILED_AUTH_LIMIT = 20;
var FAILED_AUTH_WINDOW_MS = 5 * 60 * 1e3;
function clientKey(request) {
  return request.headers.get("cf-connecting-ip") || "unknown";
}
function isAuthRateLimited(request) {
  const entry = failedAuth.get(clientKey(request));
  return Boolean(entry && Date.now() <= entry.resetAt && entry.count >= FAILED_AUTH_LIMIT);
}
function recordFailedAuth(request) {
  const key = clientKey(request);
  const now = Date.now();
  const entry = failedAuth.get(key);
  if (!entry || now > entry.resetAt) {
    failedAuth.set(key, { count: 1, resetAt: now + FAILED_AUTH_WINDOW_MS });
  } else {
    entry.count += 1;
  }
  if (failedAuth.size > 1e3) {
    for (const [k, v] of failedAuth) if (now > v.resetAt) failedAuth.delete(k);
  }
}
function corsHeaders(request) {
  const origin = request.headers.get("origin");
  const headers = {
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
    } catch {
    }
  }
  return headers;
}
function withCookie(response, cookie) {
  const headers = new Headers(response.headers);
  headers.append("set-cookie", cookie);
  return new Response(response.body, { status: response.status, headers });
}
var EMAIL_RE2 = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
function startOfTodayShanghai() {
  const shanghai = new Date(Date.now() + 8 * 60 * 60 * 1e3);
  const midnightUtc = Date.UTC(
    shanghai.getUTCFullYear(),
    shanghai.getUTCMonth(),
    shanghai.getUTCDate()
  );
  return new Date(midnightUtc - 8 * 60 * 60 * 1e3).toISOString();
}
function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}
function parseRecipients(value) {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[,;]/) : [];
  return [...new Set(list.map((v) => normalizeEmail(v)).filter(Boolean))];
}
function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}
var ADDRESS_SELECT = `SELECT a.*, u.username AS owner_username
  FROM email_addresses a LEFT JOIN users u ON u.id = a.owner_user_id`;
function mailScope(principal) {
  if (principal.role === "admin") return { clause: "1 = 1", values: [] };
  return {
    clause: `lower(envelope_to) IN
      (SELECT lower(address) FROM email_addresses WHERE owner_user_id = ?)`,
    values: [principal.userId]
  };
}
async function canAccessEmail(env, principal, envelopeTo) {
  if (principal.role === "admin") return true;
  const row = await env.DB.prepare(
    "SELECT id FROM email_addresses WHERE lower(address) = lower(?) AND owner_user_id = ?"
  ).bind(envelopeTo, principal.userId).first();
  return Boolean(row);
}
async function getAddress(env, id) {
  return env.DB.prepare(`${ADDRESS_SELECT} WHERE a.id = ?`).bind(id).first();
}
async function applyRoutingSync(env, address) {
  const result = await syncRoutingRule(
    env,
    address.address,
    Boolean(address.enabled),
    address.routing_rule_id
  );
  await env.DB.prepare(
    `UPDATE email_addresses SET routing_rule_id = ?, routing_status = ?,
     routing_error = ?, updated_at = ? WHERE id = ?`
  ).bind(result.ruleId, result.status, result.error, (/* @__PURE__ */ new Date()).toISOString(), address.id).run();
  return await getAddress(env, address.id) || address;
}
async function checkSendRateLimit(env, principal, fromAddress, limits) {
  const now = Date.now();
  const hourAgo = new Date(now - 60 * 60 * 1e3).toISOString();
  const dayAgo = new Date(now - 24 * 60 * 60 * 1e3).toISOString();
  const count = async (clause, value, since) => {
    const row = await env.DB.prepare(
      `SELECT COUNT(*) AS count FROM sent_emails WHERE ${clause} AND created_at >= ?`
    ).bind(value, since).first();
    return row?.count || 0;
  };
  if (principal.userId) {
    if (await count("user_id = ?", principal.userId, hourAgo) >= limits.send_user_hourly) {
      return `\u53D1\u9001\u8FC7\u4E8E\u9891\u7E41\uFF1A\u6BCF\u5C0F\u65F6\u6700\u591A\u53D1\u9001 ${limits.send_user_hourly} \u5C01\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5`;
    }
    if (await count("user_id = ?", principal.userId, dayAgo) >= limits.send_user_daily) {
      return `\u5DF2\u8FBE\u6BCF\u65E5\u53D1\u9001\u4E0A\u9650\uFF08${limits.send_user_daily} \u5C01\uFF09\uFF0C\u8BF7\u660E\u5929\u518D\u8BD5`;
    }
  }
  if (await count("lower(from_address) = lower(?)", fromAddress, hourAgo) >= limits.send_from_hourly) {
    return `\u8BE5\u53D1\u4EF6\u5730\u5740\u53D1\u9001\u8FC7\u4E8E\u9891\u7E41\uFF1A\u6BCF\u5C0F\u65F6\u6700\u591A\u53D1\u9001 ${limits.send_from_hourly} \u5C01\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5`;
  }
  if (await count("lower(from_address) = lower(?)", fromAddress, dayAgo) >= limits.send_from_daily) {
    return `\u8BE5\u53D1\u4EF6\u5730\u5740\u5DF2\u8FBE\u6BCF\u65E5\u53D1\u9001\u4E0A\u9650\uFF08${limits.send_from_daily} \u5C01\uFF09\uFF0C\u8BF7\u660E\u5929\u518D\u8BD5`;
  }
  return null;
}
function csrfBlocked(request) {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return false;
  if (/^Bearer\s+/i.test(request.headers.get("authorization") || "")) return false;
  const site = request.headers.get("sec-fetch-site");
  if (site && !["same-origin", "same-site", "none"].includes(site)) return true;
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host !== new URL(request.url).host;
    } catch {
      return true;
    }
  }
  return Boolean(request.headers.get("cookie"));
}
async function handleApi(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  }
  if (path === "/api/health") return json({ ok: true, app: env.APP_NAME || "Email Manager" });
  if (path === "/api/settings/public" && request.method === "GET") {
    const all = await getSettings(env);
    const pub = {};
    for (const key of PUBLIC_SETTING_KEYS) pub[key] = all[key];
    return json({ settings: pub });
  }
  if (csrfBlocked(request)) return json({ error: "\u8DE8\u7AD9\u8BF7\u6C42\u5DF2\u88AB\u62D2\u7EDD" }, 403);
  try {
    if (path === "/api/auth/me" && request.method === "GET") {
      const principal2 = await getPrincipal(request, env);
      return json({
        authenticated: Boolean(principal2),
        bootstrapRequired: await bootstrapRequired(env),
        user: principal2 ? {
          id: principal2.userId,
          username: principal2.username,
          display_name: principal2.displayName,
          role: principal2.role,
          kind: principal2.kind
        } : null,
        features: {
          sendConfigured: Boolean(env.RESEND_API_KEY),
          routingSyncConfigured: Boolean(env.CF_API_TOKEN && env.CF_ZONE_ID)
        }
      });
    }
    if (path === "/api/auth/bootstrap" && request.method === "POST") {
      if (isAuthRateLimited(request)) return json({ error: "\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" }, 429);
      if (!await bootstrapRequired(env)) {
        return json({ error: "\u7BA1\u7406\u5458\u8D26\u6237\u5DF2\u521B\u5EFA\uFF0C\u4E0D\u80FD\u91CD\u590D\u521D\u59CB\u5316" }, 409);
      }
      const body = await request.json();
      if (!body.adminToken || !env.ADMIN_TOKEN || !await timingSafeEqual(body.adminToken, env.ADMIN_TOKEN)) {
        recordFailedAuth(request);
        return json({ error: "ADMIN_TOKEN \u4E0D\u6B63\u786E" }, 401);
      }
      const username = (body.username || "").trim();
      if (!validateUsername(username)) {
        return json({ error: "\u7528\u6237\u540D\u9700\u4E3A 3-32 \u4F4D\u5B57\u6BCD\u3001\u6570\u5B57\u3001_ . -" }, 400);
      }
      if (!body.password || !validatePassword(body.password)) {
        return json({ error: "\u5BC6\u7801\u81F3\u5C11 8 \u4F4D" }, 400);
      }
      const { hash, salt } = await hashPassword(body.password);
      const id = getId();
      const now = (/* @__PURE__ */ new Date()).toISOString();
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
      if (isAuthRateLimited(request)) return json({ error: "\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" }, 429);
      const body = await request.json();
      const user = await env.DB.prepare(
        "SELECT * FROM users WHERE username = ? COLLATE NOCASE"
      ).bind((body.username || "").trim()).first();
      if (!user || !user.enabled || !body.password || !await verifyPassword(user, body.password)) {
        recordFailedAuth(request);
        return json({ error: "\u7528\u6237\u540D\u6216\u5BC6\u7801\u4E0D\u6B63\u786E" }, 401);
      }
      const cookie = await createSession(request, env, user.id);
      return withCookie(json({ ok: true, user: publicUser(user) }), cookie);
    }
    if (path === "/api/auth/admin-token" && request.method === "POST") {
      if (isAuthRateLimited(request)) return json({ error: "\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" }, 429);
      const body = await request.json();
      if (!body.adminToken || !env.ADMIN_TOKEN || !await timingSafeEqual(body.adminToken, env.ADMIN_TOKEN)) {
        recordFailedAuth(request);
        return json({ error: "ADMIN_TOKEN \u4E0D\u6B63\u786E" }, 401);
      }
      const cookie = await createAdminSession(request, env);
      return withCookie(json({ ok: true }), cookie);
    }
    if (path === "/api/auth/logout" && request.method === "POST") {
      const cookie = await destroySession(request, env);
      return withCookie(json({ ok: true }), cookie);
    }
    const principal = await getPrincipal(request, env);
    if (!principal) {
      if (isAuthRateLimited(request)) return json({ error: "\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" }, 429);
      recordFailedAuth(request);
      return json({ error: "Unauthorized" }, 401);
    }
    const isAdmin = principal.role === "admin";
    const requireAdmin = () => isAdmin ? null : json({ error: "\u9700\u8981\u7BA1\u7406\u5458\u6743\u9650" }, 403);
    if (path === "/api/settings" && request.method === "GET") {
      const denied = requireAdmin();
      if (denied) return denied;
      return json({ settings: await getSettings(env) });
    }
    if (path === "/api/settings" && request.method === "PUT") {
      const denied = requireAdmin();
      if (denied) return denied;
      const body = await request.json();
      if (!body.settings || typeof body.settings !== "object") {
        return json({ error: "\u8BF7\u6C42\u683C\u5F0F\u4E0D\u6B63\u786E" }, 400);
      }
      const result = await saveSettings(env, body.settings);
      if ("error" in result) return json({ error: result.error }, 400);
      return json({ ok: true, settings: result.settings });
    }
    if (path === "/api/rejected-addresses" && request.method === "GET") {
      const denied = requireAdmin();
      if (denied) return denied;
      const rows = await env.DB.prepare(
        "SELECT id, address, reason, created_at FROM rejected_addresses ORDER BY created_at DESC"
      ).all();
      return json({ rejected: rows.results || [] });
    }
    if (path === "/api/rejected-addresses" && request.method === "POST") {
      const denied = requireAdmin();
      if (denied) return denied;
      const body = await request.json();
      const address = normalizeEmail(body.address);
      if (!EMAIL_RE2.test(address)) return json({ error: "\u90AE\u7BB1\u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E" }, 400);
      await env.DB.prepare(
        `INSERT INTO rejected_addresses (id, address, reason, created_at) VALUES (?, ?, ?, ?)
         ON CONFLICT(address) DO UPDATE SET reason = excluded.reason`
      ).bind(
        getId(),
        address,
        typeof body.reason === "string" ? body.reason.slice(0, 200) || null : null,
        (/* @__PURE__ */ new Date()).toISOString()
      ).run();
      await writeLog(env.DB, "address.reject", null, address);
      return json({ ok: true }, 201);
    }
    const rejectedMatch = path.match(/^\/api\/rejected-addresses\/([0-9a-f-]+)$/i);
    if (rejectedMatch && request.method === "DELETE") {
      const denied = requireAdmin();
      if (denied) return denied;
      await env.DB.prepare("DELETE FROM rejected_addresses WHERE id = ?").bind(rejectedMatch[1]).run();
      return json({ ok: true });
    }
    if (path === "/api/users" && request.method === "GET") {
      const denied = requireAdmin();
      if (denied) return denied;
      const rows = await env.DB.prepare(
        `SELECT u.*, COUNT(a.id) AS address_count
         FROM users u LEFT JOIN email_addresses a ON a.owner_user_id = u.id
         GROUP BY u.id ORDER BY u.created_at`
      ).all();
      return json({
        users: (rows.results || []).map((u) => ({ ...publicUser(u), address_count: u.address_count }))
      });
    }
    if (path === "/api/users" && request.method === "POST") {
      const denied = requireAdmin();
      if (denied) return denied;
      const body = await request.json();
      const username = (body.username || "").trim();
      if (!validateUsername(username)) return json({ error: "\u7528\u6237\u540D\u9700\u4E3A 3-32 \u4F4D\u5B57\u6BCD\u3001\u6570\u5B57\u3001_ . -" }, 400);
      if (!body.password || !validatePassword(body.password)) return json({ error: "\u5BC6\u7801\u81F3\u5C11 8 \u4F4D" }, 400);
      const role = body.role === "admin" ? "admin" : "user";
      const existing = await env.DB.prepare(
        "SELECT id FROM users WHERE username = ? COLLATE NOCASE"
      ).bind(username).first();
      if (existing) return json({ error: "\u7528\u6237\u540D\u5DF2\u5B58\u5728" }, 409);
      const { hash, salt } = await hashPassword(body.password);
      const id = getId();
      const now = (/* @__PURE__ */ new Date()).toISOString();
      await env.DB.prepare(
        `INSERT INTO users (id, username, display_name, password_hash, password_salt,
         role, enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`
      ).bind(id, username, (body.displayName || "").slice(0, 100) || null, hash, salt, role, now, now).run();
      await writeLog(env.DB, "user.create", id, `${username} (${role})`);
      const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
      return json({ ok: true, user: user ? publicUser(user) : null }, 201);
    }
    const userMatch = path.match(/^\/api\/users\/([0-9a-f-]+)$/i);
    if (userMatch && request.method === "PATCH") {
      const denied = requireAdmin();
      if (denied) return denied;
      const target = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userMatch[1]).first();
      if (!target) return json({ error: "\u7528\u6237\u4E0D\u5B58\u5728" }, 404);
      const body = await request.json();
      const role = body.role === "admin" || body.role === "user" ? body.role : target.role;
      const enabled = typeof body.enabled === "boolean" ? body.enabled ? 1 : 0 : target.enabled;
      if (target.role === "admin" && (role !== "admin" || !enabled)) {
        const admins = await env.DB.prepare(
          "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND enabled = 1"
        ).first();
        if ((admins?.count || 0) <= 1) return json({ error: "\u4E0D\u80FD\u505C\u7528\u6216\u964D\u7EA7\u6700\u540E\u4E00\u4E2A\u7BA1\u7406\u5458" }, 400);
      }
      let hash = target.password_hash;
      let salt = target.password_salt;
      if (body.password) {
        if (!validatePassword(body.password)) return json({ error: "\u5BC6\u7801\u81F3\u5C11 8 \u4F4D" }, 400);
        ({ hash, salt } = await hashPassword(body.password));
        await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(target.id).run();
      }
      await env.DB.prepare(
        `UPDATE users SET display_name = ?, role = ?, enabled = ?,
         password_hash = ?, password_salt = ?, updated_at = ? WHERE id = ?`
      ).bind(
        body.displayName !== void 0 ? body.displayName.slice(0, 100) || null : target.display_name,
        role,
        enabled,
        hash,
        salt,
        (/* @__PURE__ */ new Date()).toISOString(),
        target.id
      ).run();
      if (!enabled) {
        await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(target.id).run();
      }
      await writeLog(env.DB, "user.update", target.id, target.username);
      const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(target.id).first();
      return json({ ok: true, user: user ? publicUser(user) : null });
    }
    if (userMatch && request.method === "DELETE") {
      const denied = requireAdmin();
      if (denied) return denied;
      const target = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userMatch[1]).first();
      if (!target) return json({ error: "\u7528\u6237\u4E0D\u5B58\u5728" }, 404);
      if (principal.userId === target.id) return json({ error: "\u4E0D\u80FD\u5220\u9664\u5F53\u524D\u767B\u5F55\u8D26\u6237" }, 400);
      if (target.role === "admin") {
        const admins = await env.DB.prepare(
          "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND enabled = 1"
        ).first();
        if ((admins?.count || 0) <= 1) return json({ error: "\u4E0D\u80FD\u5220\u9664\u6700\u540E\u4E00\u4E2A\u7BA1\u7406\u5458" }, 400);
      }
      await env.DB.batch([
        env.DB.prepare("UPDATE email_addresses SET owner_user_id = NULL WHERE owner_user_id = ?").bind(target.id),
        env.DB.prepare("UPDATE sent_emails SET user_id = NULL WHERE user_id = ?").bind(target.id),
        env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(target.id),
        env.DB.prepare("DELETE FROM users WHERE id = ?").bind(target.id)
      ]);
      await writeLog(env.DB, "user.delete", target.id, target.username);
      return json({ ok: true });
    }
    if (path === "/api/addresses" && request.method === "GET") {
      const rows = isAdmin ? await env.DB.prepare(`${ADDRESS_SELECT} ORDER BY a.address`).all() : await env.DB.prepare(`${ADDRESS_SELECT} WHERE a.owner_user_id = ? ORDER BY a.address`).bind(principal.userId).all();
      return json({ addresses: rows.results || [] });
    }
    if (path === "/api/addresses" && request.method === "POST") {
      const denied = requireAdmin();
      if (denied) return denied;
      const body = await request.json();
      const address = normalizeEmail(body.address);
      if (!EMAIL_RE2.test(address)) return json({ error: "\u90AE\u7BB1\u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E" }, 400);
      const forwardTo = body.forwardTo ? normalizeEmail(body.forwardTo) : null;
      if (forwardTo && !EMAIL_RE2.test(forwardTo)) return json({ error: "\u8F6C\u53D1\u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E" }, 400);
      if (forwardTo === address) return json({ error: "\u4E0D\u80FD\u8F6C\u53D1\u7ED9\u81EA\u5DF1" }, 400);
      if (body.ownerUserId) {
        const owner = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(body.ownerUserId).first();
        if (!owner) return json({ error: "\u6240\u5C5E\u7528\u6237\u4E0D\u5B58\u5728" }, 400);
      }
      const existing = await env.DB.prepare(
        "SELECT id FROM email_addresses WHERE lower(address) = ?"
      ).bind(address).first();
      if (existing) return json({ error: "\u8BE5\u90AE\u7BB1\u5730\u5740\u5DF2\u5B58\u5728" }, 409);
      const id = getId();
      const now = (/* @__PURE__ */ new Date()).toISOString();
      await env.DB.prepare(
        `INSERT INTO email_addresses
         (id, address, enabled, note, created_at, owner_user_id, display_name,
          forward_to, routing_status, updated_at)
         VALUES (?, ?, 1, ?, ?, ?, ?, ?, 'manual', ?)`
      ).bind(
        id,
        address,
        (body.note || "").slice(0, 200) || null,
        now,
        body.ownerUserId || null,
        (body.displayName || "").slice(0, 100) || null,
        forwardTo,
        now
      ).run();
      await env.DB.prepare("DELETE FROM rejected_addresses WHERE lower(address) = ?").bind(address).run().catch(() => {
      });
      await writeLog(env.DB, "address.create", id, address);
      const created = await getAddress(env, id);
      const synced = created ? await applyRoutingSync(env, created) : null;
      return json({ ok: true, address: synced }, 201);
    }
    const addressMatch = path.match(/^\/api\/addresses\/([^/]+)$/);
    const addressId = addressMatch ? safeDecode(addressMatch[1]) : null;
    if (addressMatch && request.method === "PATCH") {
      const denied = requireAdmin();
      if (denied) return denied;
      const target = addressId ? await getAddress(env, addressId) : null;
      if (!target) return json({ error: "\u90AE\u7BB1\u5730\u5740\u4E0D\u5B58\u5728" }, 404);
      const body = await request.json();
      const forwardTo = body.forwardTo !== void 0 ? body.forwardTo ? normalizeEmail(body.forwardTo) : null : target.forward_to;
      if (forwardTo && !EMAIL_RE2.test(forwardTo)) return json({ error: "\u8F6C\u53D1\u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E" }, 400);
      if (forwardTo === target.address.toLowerCase()) return json({ error: "\u4E0D\u80FD\u8F6C\u53D1\u7ED9\u81EA\u5DF1" }, 400);
      const ownerUserId = body.ownerUserId !== void 0 ? body.ownerUserId : target.owner_user_id;
      if (ownerUserId) {
        const owner = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(ownerUserId).first();
        if (!owner) return json({ error: "\u6240\u5C5E\u7528\u6237\u4E0D\u5B58\u5728" }, 400);
      }
      const enabled = typeof body.enabled === "boolean" ? body.enabled ? 1 : 0 : target.enabled;
      await env.DB.prepare(
        `UPDATE email_addresses SET note = ?, display_name = ?, owner_user_id = ?,
         forward_to = ?, enabled = ?, updated_at = ? WHERE id = ?`
      ).bind(
        body.note !== void 0 ? body.note.slice(0, 200) || null : target.note,
        body.displayName !== void 0 ? (body.displayName || "").slice(0, 100) || null : target.display_name,
        ownerUserId,
        forwardTo,
        enabled,
        (/* @__PURE__ */ new Date()).toISOString(),
        target.id
      ).run();
      await writeLog(env.DB, "address.update", target.id, target.address);
      const updated = await getAddress(env, target.id);
      const synced = updated ? await applyRoutingSync(env, updated) : null;
      return json({ ok: true, address: synced });
    }
    if (addressMatch && request.method === "DELETE") {
      const denied = requireAdmin();
      if (denied) return denied;
      const target = addressId ? await getAddress(env, addressId) : null;
      if (!target) return json({ error: "\u90AE\u7BB1\u5730\u5740\u4E0D\u5B58\u5728" }, 404);
      const result = await deleteRoutingRule(env, target.address, target.routing_rule_id);
      if (result.status === "error") {
        return json({
          error: `Cloudflare \u8DEF\u7531\u89C4\u5219\u5220\u9664\u5931\u8D25\uFF0C\u672A\u5220\u9664\u672C\u5730\u5730\u5740\uFF1A${result.error}`
        }, 502);
      }
      await env.DB.prepare("DELETE FROM email_addresses WHERE id = ?").bind(target.id).run();
      if (url.searchParams.get("reject") === "1") {
        await env.DB.prepare(
          `INSERT INTO rejected_addresses (id, address, reason, created_at) VALUES (?, ?, ?, ?)
           ON CONFLICT(address) DO NOTHING`
        ).bind(
          getId(),
          target.address.toLowerCase(),
          "\u5220\u9664\u5730\u5740\u65F6\u52A0\u5165\u62D2\u6536\u540D\u5355",
          (/* @__PURE__ */ new Date()).toISOString()
        ).run().catch(() => {
        });
      }
      await writeLog(env.DB, "address.delete", target.id, target.address);
      return json({
        ok: true,
        routingStatus: result.status,
        warning: result.status === "manual" ? "\u672C\u5730\u5730\u5740\u5DF2\u5220\u9664\uFF1B\u5982\u66FE\u624B\u52A8\u521B\u5EFA Email Routing \u89C4\u5219\uFF0C\u8BF7\u5728 Cloudflare \u4E2D\u4E00\u5E76\u5220\u9664\u3002" : null
      });
    }
    if (path === "/api/stats" && request.method === "GET") {
      const scope = mailScope(principal);
      const mailbox = normalizeEmail(url.searchParams.get("mailbox") || "");
      const clauses = [scope.clause];
      const values = [...scope.values];
      if (mailbox) {
        clauses.push("lower(envelope_to) = ?");
        values.push(mailbox);
      }
      const where = clauses.join(" AND ");
      const [total, unread, today] = await Promise.all([
        env.DB.prepare(`SELECT COUNT(*) AS count FROM emails WHERE ${where} AND status != 'trashed'`).bind(...values).first(),
        env.DB.prepare(`SELECT COUNT(*) AS count FROM emails WHERE ${where} AND status = 'unread'`).bind(...values).first(),
        env.DB.prepare(`SELECT COUNT(*) AS count FROM emails WHERE ${where} AND status != 'trashed' AND received_at >= ?`).bind(...values, startOfTodayShanghai()).first()
      ]);
      return json({ total: total?.count || 0, unread: unread?.count || 0, today: today?.count || 0 });
    }
    if (path === "/api/emails" && request.method === "GET") {
      if (ctx) ctx.waitUntil(purgeExpiredTrash(env).catch(() => {
      }));
      const q = (url.searchParams.get("q") || "").trim().slice(0, 200);
      const status = url.searchParams.get("status");
      const mailbox = normalizeEmail(url.searchParams.get("mailbox") || "");
      const limit = parseLimit(url.searchParams.get("limit"));
      const cursor = url.searchParams.get("before");
      const scope = mailScope(principal);
      const clauses = [scope.clause];
      const values = [...scope.values];
      if (mailbox) {
        clauses.push("lower(envelope_to) = ?");
        values.push(mailbox);
      }
      if (q) {
        clauses.push(
          "(subject LIKE ? ESCAPE '\\' OR envelope_from LIKE ? ESCAPE '\\' OR envelope_to LIKE ? ESCAPE '\\' OR text_body LIKE ? ESCAPE '\\')"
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
      const emails = result.results || [];
      const last = emails[emails.length - 1];
      return json({
        emails,
        nextCursor: emails.length === limit && last ? `${last.received_at}|${last.id}` : null
      });
    }
    if (path === "/api/emails/batch" && request.method === "POST") {
      const body = await request.json().catch(() => null);
      const actions = ["read", "unread", "archived", "spam", "delete", "move", "restore", "purge"];
      if (!body || !Array.isArray(body.ids) || typeof body.action !== "string" || !actions.includes(body.action)) {
        return json({ error: "Invalid batch request" }, 400);
      }
      const ids = [...new Set(body.ids.filter(
        (id) => typeof id === "string" && id.length > 0
      ))];
      if (!ids.length || ids.length > 200) {
        return json({ error: "ids must contain 1-200 emails" }, 400);
      }
      const action = body.action;
      let target = "";
      if (action === "move") {
        target = normalizeEmail(body.target);
        const row = target ? await env.DB.prepare(
          "SELECT owner_user_id FROM email_addresses WHERE lower(address) = ?"
        ).bind(target).first() : null;
        if (!row || principal.role !== "admin" && row.owner_user_id !== principal.userId) {
          return json({ error: "\u76EE\u6807\u5730\u5740\u4E0D\u5B58\u5728\u6216\u65E0\u6743\u8F6C\u79FB\u5230\u8BE5\u5730\u5740" }, 400);
        }
      }
      let done = 0, skipped = 0;
      for (const id of ids) {
        const email = await env.DB.prepare(
          "SELECT id, envelope_to, subject, raw_key, status FROM emails WHERE id = ?"
        ).bind(id).first();
        if (!email || !await canAccessEmail(env, principal, email.envelope_to)) {
          skipped++;
          continue;
        }
        if (action === "purge" || action === "delete" && email.status === "trashed") {
          if (email.status !== "trashed") {
            skipped++;
            continue;
          }
          await purgeEmail(env, id, email.raw_key);
        } else if (action === "delete") {
          await env.DB.prepare(
            "UPDATE emails SET status = 'trashed', deleted_at = ? WHERE id = ?"
          ).bind((/* @__PURE__ */ new Date()).toISOString(), id).run();
        } else if (action === "restore") {
          if (email.status !== "trashed") {
            skipped++;
            continue;
          }
          await env.DB.prepare(
            "UPDATE emails SET status = 'read', deleted_at = NULL WHERE id = ?"
          ).bind(id).run();
        } else if (action === "move") {
          await env.DB.prepare("UPDATE emails SET envelope_to = ? WHERE id = ?").bind(target, id).run();
        } else {
          await env.DB.prepare("UPDATE emails SET status = ? WHERE id = ?").bind(action, id).run();
        }
        done++;
      }
      await writeLog(
        env.DB,
        `email.batch.${action}`,
        null,
        `done=${done} skipped=${skipped}${action === "move" ? ` target=${target}` : ""}`
      );
      return json({ ok: true, done, skipped });
    }
    const detailMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)$/i);
    if (detailMatch && request.method === "GET") {
      const email = await env.DB.prepare("SELECT * FROM emails WHERE id = ?").bind(detailMatch[1]).first();
      if (!email || !await canAccessEmail(env, principal, email.envelope_to)) {
        return json({ error: "Not found" }, 404);
      }
      const attachments = await env.DB.prepare(
        "SELECT id, filename, content_type, size_bytes, inline_content_id FROM attachments WHERE email_id = ?"
      ).bind(email.id).all();
      return json({ email, attachments: attachments.results || [] });
    }
    const restoreMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)\/restore$/i);
    if (restoreMatch && request.method === "POST") {
      const email = await env.DB.prepare("SELECT envelope_to, status FROM emails WHERE id = ?").bind(restoreMatch[1]).first();
      if (!email || !await canAccessEmail(env, principal, email.envelope_to)) {
        return json({ error: "Not found" }, 404);
      }
      if (email.status !== "trashed") return json({ error: "\u90AE\u4EF6\u4E0D\u5728\u56DE\u6536\u7AD9" }, 400);
      await env.DB.prepare(
        "UPDATE emails SET status = 'read', deleted_at = NULL WHERE id = ?"
      ).bind(restoreMatch[1]).run();
      await writeLog(env.DB, "email.restore", restoreMatch[1], null);
      return json({ ok: true });
    }
    if (detailMatch && request.method === "DELETE") {
      const email = await env.DB.prepare("SELECT * FROM emails WHERE id = ?").bind(detailMatch[1]).first();
      if (!email || !await canAccessEmail(env, principal, email.envelope_to)) {
        return json({ error: "Not found" }, 404);
      }
      if (email.status === "trashed") {
        await purgeEmail(env, email.id, email.raw_key);
        await writeLog(env.DB, "email.purge", email.id, email.subject);
        return json({ ok: true, purged: true });
      }
      await env.DB.prepare(
        "UPDATE emails SET status = 'trashed', deleted_at = ? WHERE id = ?"
      ).bind((/* @__PURE__ */ new Date()).toISOString(), email.id).run();
      await writeLog(env.DB, "email.delete", email.id, email.subject);
      return json({ ok: true, trashed: true });
    }
    const statusMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)\/status$/i);
    if (statusMatch && request.method === "PATCH") {
      const email = await env.DB.prepare("SELECT envelope_to FROM emails WHERE id = ?").bind(statusMatch[1]).first();
      if (!email || !await canAccessEmail(env, principal, email.envelope_to)) {
        return json({ error: "Not found" }, 404);
      }
      const body = await request.json();
      if (!body.status || !["unread", "read", "archived", "spam"].includes(body.status)) {
        return json({ error: "Invalid status" }, 400);
      }
      await env.DB.prepare("UPDATE emails SET status = ?, deleted_at = NULL WHERE id = ?").bind(body.status, statusMatch[1]).run();
      await writeLog(env.DB, "email.status", statusMatch[1], body.status);
      return json({ ok: true });
    }
    const attachmentMatch = path.match(/^\/api\/attachments\/([0-9a-f-]+)$/i);
    if (attachmentMatch && request.method === "GET") {
      const row = await env.DB.prepare(
        `SELECT a.filename, a.content_type, a.r2_key, e.envelope_to
         FROM attachments a JOIN emails e ON e.id = a.email_id WHERE a.id = ?`
      ).bind(attachmentMatch[1]).first();
      if (!row || !await canAccessEmail(env, principal, row.envelope_to)) {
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
      ).bind(rawMatch[1]).first();
      if (!row || !await canAccessEmail(env, principal, row.envelope_to)) {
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
    if (path === "/api/send" && request.method === "POST") {
      const body = await request.json();
      const fromAddress = normalizeEmail(body.fromAddress);
      const to = parseRecipients(body.to);
      const cc = parseRecipients(body.cc);
      const subject = (body.subject || "").trim().slice(0, 500);
      const text = (body.text || "").slice(0, 2e5);
      const html = (body.html || "").slice(0, 2e5);
      if (!EMAIL_RE2.test(fromAddress)) return json({ error: "\u53D1\u4EF6\u5730\u5740\u4E0D\u6B63\u786E" }, 400);
      if (!to.length || to.some((addr) => !EMAIL_RE2.test(addr))) {
        return json({ error: "\u6536\u4EF6\u4EBA\u5730\u5740\u4E0D\u6B63\u786E" }, 400);
      }
      if (cc.some((addr) => !EMAIL_RE2.test(addr))) return json({ error: "\u6284\u9001\u5730\u5740\u4E0D\u6B63\u786E" }, 400);
      const settings = await getSettings(env);
      if (to.length + cc.length > settings.send_max_recipients) {
        return json({ error: `\u6536\u4EF6\u4EBA\u8FC7\u591A\uFF1A\u6BCF\u5C01\u90AE\u4EF6\u6700\u591A ${settings.send_max_recipients} \u4E2A\u6536\u4EF6\u4EBA\uFF08To+Cc\uFF09` }, 429);
      }
      if (!subject) return json({ error: "\u4E3B\u9898\u4E0D\u80FD\u4E3A\u7A7A" }, 400);
      if (!text && !html) return json({ error: "\u6B63\u6587\u4E0D\u80FD\u4E3A\u7A7A" }, 400);
      const fromRow = await env.DB.prepare(
        `${ADDRESS_SELECT} WHERE lower(a.address) = ?`
      ).bind(fromAddress).first();
      if (!fromRow) return json({ error: "\u53D1\u4EF6\u5730\u5740\u672A\u767B\u8BB0\uFF0C\u8BF7\u5148\u5728\u90AE\u7BB1\u5730\u5740\u4E2D\u521B\u5EFA" }, 400);
      if (!fromRow.enabled) return json({ error: "\u53D1\u4EF6\u5730\u5740\u5DF2\u505C\u7528" }, 400);
      if (!isAdmin && fromRow.owner_user_id !== principal.userId) {
        return json({ error: "\u53EA\u80FD\u4F7F\u7528\u5206\u914D\u7ED9\u81EA\u5DF1\u7684\u90AE\u7BB1\u5730\u5740\u53D1\u4FE1" }, 403);
      }
      let inReplyTo = null;
      if (body.replyToEmailId) {
        const original = await env.DB.prepare(
          "SELECT message_id, envelope_to FROM emails WHERE id = ?"
        ).bind(body.replyToEmailId).first();
        if (!original || !await canAccessEmail(env, principal, original.envelope_to)) {
          return json({ error: "\u539F\u90AE\u4EF6\u4E0D\u5B58\u5728" }, 404);
        }
        inReplyTo = original.message_id;
      }
      const rateLimited = await checkSendRateLimit(env, principal, fromRow.address, settings);
      if (rateLimited) return json({ error: rateLimited }, 429);
      if (!env.RESEND_API_KEY) {
        return json({
          error: "\u53D1\u4FE1\u672A\u914D\u7F6E\uFF1A\u8BF7\u5148\u5728 Resend \u9A8C\u8BC1\u57DF\u540D\uFF0C\u5E76\u8FD0\u884C npx wrangler secret put RESEND_API_KEY \u8BBE\u7F6E\u5BC6\u94A5\u3002"
        }, 503);
      }
      const from = fromRow.display_name ? `${fromRow.display_name} <${fromRow.address}>` : fromRow.address;
      const sentId = getId();
      const now = (/* @__PURE__ */ new Date()).toISOString();
      let providerId = null;
      let errorMessage = null;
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
            ...cc.length ? { cc } : {},
            subject,
            ...text ? { text } : {},
            ...html ? { html } : {},
            reply_to: fromRow.address,
            ...inReplyTo ? { headers: { "In-Reply-To": inReplyTo, "References": inReplyTo } } : {}
          })
        });
        const data = await response.json().catch(() => null);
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
        sentId,
        principal.userId,
        fromRow.address,
        JSON.stringify(to),
        cc.length ? JSON.stringify(cc) : null,
        subject,
        text || null,
        html || null,
        providerId,
        errorMessage ? "failed" : "sent",
        errorMessage,
        body.replyToEmailId || null,
        now
      ).run();
      await writeLog(env.DB, errorMessage ? "email.send_failed" : "email.send", sentId, subject);
      if (errorMessage) return json({ error: `\u53D1\u9001\u5931\u8D25\uFF1A${errorMessage}`, id: sentId }, 502);
      return json({ ok: true, id: sentId, providerId }, 201);
    }
    if (path === "/api/sent" && request.method === "GET") {
      const limit = parseLimit(url.searchParams.get("limit"));
      const mailbox = normalizeEmail(url.searchParams.get("mailbox") || "");
      const clauses = [];
      const values = [];
      if (!isAdmin) {
        clauses.push("user_id = ?");
        values.push(principal.userId);
      }
      if (mailbox) {
        clauses.push("lower(from_address) = ?");
        values.push(mailbox);
      }
      const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
      const rows = await env.DB.prepare(
        `SELECT id, user_id, from_address, to_addresses, cc_addresses, subject,
          text_body, provider, provider_id, status, error_message, created_at
         FROM sent_emails ${where} ORDER BY created_at DESC LIMIT ?`
      ).bind(...values, limit).all();
      return json({ sent: rows.results || [] });
    }
    if (path === "/api/rules" && request.method === "GET") {
      const denied = requireAdmin();
      if (denied) return denied;
      const rows = await env.DB.prepare("SELECT * FROM email_rules ORDER BY created_at DESC").all();
      return json({ rules: rows.results || [] });
    }
    if (path === "/api/rules" && request.method === "POST") {
      const denied = requireAdmin();
      if (denied) return denied;
      const body = await request.json();
      const allowed = {
        field: ["from", "to", "subject", "text"],
        operator: ["contains", "equals", "starts_with"],
        action: ["archive", "mark_read", "block"]
      };
      if (!body.name?.trim() || !allowed.field.includes(body.field) || !allowed.operator.includes(body.operator) || !allowed.action.includes(body.action) || !body.value?.trim()) return json({ error: "Invalid rule" }, 400);
      const id = getId();
      await env.DB.prepare(
        `INSERT INTO email_rules (id, name, field, operator, value, action, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id,
        body.name.slice(0, 100),
        body.field,
        body.operator,
        body.value.slice(0, 300),
        body.action,
        (/* @__PURE__ */ new Date()).toISOString()
      ).run();
      return json({ ok: true, id }, 201);
    }
    const ruleMatch = path.match(/^\/api\/rules\/([0-9a-f-]+)$/i);
    if (ruleMatch && request.method === "DELETE") {
      const denied = requireAdmin();
      if (denied) return denied;
      const result = await env.DB.prepare("DELETE FROM email_rules WHERE id = ?").bind(ruleMatch[1]).run();
      if (!result.meta.changes) return json({ error: "Not found" }, 404);
      return json({ ok: true });
    }
    return json({ error: "Not found" }, 404);
  } catch (error) {
    console.error("API error", error);
    return json({ error: "Internal error" }, 500);
  }
}

// src/fetch.ts
function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("referrer-policy", "no-referrer");
  headers.set("x-frame-options", "DENY");
  headers.set(
    "content-security-policy",
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https: http:; connect-src 'self'; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  );
  return new Response(response.body, { status: response.status, headers });
}
async function fetchHandler(request, env, ctx) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) return withSecurityHeaders(await handleApi(request, env, ctx));
  return withSecurityHeaders(await env.ASSETS.fetch(request));
}

// src/pages.ts
var pages_default = { fetch: fetchHandler };
export {
  pages_default as default
};
