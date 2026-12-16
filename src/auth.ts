import type { Env } from "./types";
import { getId } from "./utils";

export interface Principal {
  kind: "admin-token" | "user";
  userId: string | null;
  username: string;
  displayName: string | null;
  role: "admin" | "user";
}

export interface UserRow {
  id: string;
  username: string;
  display_name: string | null;
  password_hash: string;
  password_salt: string;
  role: "admin" | "user";
  enabled: number;
  created_at: string;
  updated_at: string;
}

const SESSION_COOKIE = "session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 100_000;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function timingSafeEqual(a: string, b: string): Promise<boolean> {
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

async function derivePassword(password: string, salt: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS },
    key, 256
  );
  return new Uint8Array(bits);
}

export async function hashPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await derivePassword(password, salt);
  return { hash: bytesToBase64(derived), salt: bytesToBase64(salt) };
}

export async function verifyPassword(user: UserRow, password: string): Promise<boolean> {
  const derived = await derivePassword(password, base64ToBytes(user.password_salt));
  return timingSafeEqual(bytesToBase64(derived), user.password_hash);
}

export function validateUsername(username: string): boolean {
  return /^[a-zA-Z0-9_.-]{3,32}$/.test(username);
}

export function validatePassword(password: string): boolean {
  return password.length >= 8 && password.length <= 200;
}

function sessionCookie(request: Request, token: string, maxAgeSeconds: number): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSeconds}${secure}`;
}

export async function createSession(
  request: Request, env: Env, userId: string
): Promise<string> {
  const token = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  const now = new Date();
  await env.DB.prepare(
    "INSERT INTO sessions (id, token_hash, user_id, expires_at, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(
    getId(), await sha256Hex(token), userId,
    new Date(now.getTime() + SESSION_TTL_MS).toISOString(),
    now.toISOString(), now.toISOString()
  ).run();
  return sessionCookie(request, token, Math.floor(SESSION_TTL_MS / 1000));
}

function readSessionToken(request: Request): string | null {
  const cookie = request.headers.get("cookie") || "";
  for (const part of cookie.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE) return rest.join("=") || null;
  }
  return null;
}

/** Invalidate every session of a user except the one making this request. */
export async function deleteOtherSessions(
  request: Request, env: Env, userId: string
): Promise<void> {
  const token = readSessionToken(request);
  const hash = token ? await sha256Hex(token) : "";
  await env.DB.prepare(
    "DELETE FROM sessions WHERE user_id = ? AND token_hash != ?"
  ).bind(userId, hash).run();
}

export async function destroySession(request: Request, env: Env): Promise<string> {
  const token = readSessionToken(request);
  if (token) {
    const hash = await sha256Hex(token);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(hash),
      env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(hash)
    ]).catch(async () => {
      // admin_sessions may not exist before migration 0006 on first deploy.
      await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(hash).run();
    });
  }
  return sessionCookie(request, "", 0);
}

/** Exchange ADMIN_TOKEN for a short-lived HttpOnly admin session (12h),
 *  so the browser never stores the raw token. */
export async function createAdminSession(request: Request, env: Env): Promise<string> {
  const token = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  const now = new Date();
  const ttlMs = 12 * 60 * 60 * 1000;
  await env.DB.prepare(
    "INSERT INTO admin_sessions (id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).bind(getId(), await sha256Hex(token),
    new Date(now.getTime() + ttlMs).toISOString(), now.toISOString()).run();
  return sessionCookie(request, token, Math.floor(ttlMs / 1000));
}

export async function getPrincipal(request: Request, env: Env): Promise<Principal | null> {
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (bearer && env.ADMIN_TOKEN && await timingSafeEqual(bearer, env.ADMIN_TOKEN)) {
    return {
      kind: "admin-token", userId: null, username: "admin",
      displayName: "管理员（令牌）", role: "admin"
    };
  }

  const token = readSessionToken(request);
  if (!token) return null;
  const adminSession = await env.DB.prepare(
    "SELECT expires_at FROM admin_sessions WHERE token_hash = ?"
  ).bind(await sha256Hex(token)).first<{ expires_at: string }>().catch(() => null);
  if (adminSession && new Date(adminSession.expires_at).getTime() > Date.now()) {
    return {
      kind: "admin-token", userId: null, username: "admin",
      displayName: "管理员（令牌）", role: "admin"
    };
  }
  const row = await env.DB.prepare(
    `SELECT u.id, u.username, u.display_name, u.role, u.enabled, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?`
  ).bind(await sha256Hex(token)).first<{
    id: string; username: string; display_name: string | null;
    role: "admin" | "user"; enabled: number; expires_at: string;
  }>();
  if (!row || !row.enabled || new Date(row.expires_at).getTime() <= Date.now()) return null;
  return {
    kind: "user", userId: row.id, username: row.username,
    displayName: row.display_name, role: row.role
  };
}

export async function bootstrapRequired(env: Env): Promise<boolean> {
  const row = await env.DB.prepare("SELECT COUNT(*) AS count FROM users")
    .first<{ count: number }>();
  return !row || row.count === 0;
}

export function publicUser(user: UserRow) {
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
