import type { Env } from "./types";

export interface SystemSettings {
  site_title: string;
  default_theme: string;
  default_accent: string;
  default_background: string;
  announcement: string;
  send_max_recipients: number;
  send_user_hourly: number;
  send_user_daily: number;
  send_from_hourly: number;
  send_from_daily: number;
  auto_register_enabled: boolean;
  auto_register_daily_cap: number;
  unknown_recipient_daily_cap: number;
  default_forward_address: string;
}

export const SETTING_DEFAULTS: SystemSettings = {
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

const THEMES = ["linear", "midnight", "graphite", "light", "forest", "plum"];
const BACKGROUNDS = ["solid", "gradient", "glow"];
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const HEX_RE = /^#[0-9a-f]{6}$/i;

type Validator = (value: unknown) => { ok: true; value: unknown } | { ok: false; error: string };

const str = (max: number, allowEmpty = false): Validator => (value) => {
  if (typeof value !== "string") return { ok: false, error: "必须是文本" };
  const v = value.trim();
  if (!allowEmpty && !v) return { ok: false, error: "不能为空" };
  if (v.length > max) return { ok: false, error: `最长 ${max} 个字符` };
  return { ok: true, value: v };
};
const int = (min: number, max: number): Validator => (value) => {
  const v = typeof value === "number" ? value
    : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
  if (!Number.isInteger(v) || v < min || v > max) {
    return { ok: false, error: `必须是 ${min}-${max} 的整数` };
  }
  return { ok: true, value: v };
};
const oneOf = (options: string[]): Validator => (value) =>
  typeof value === "string" && options.includes(value)
    ? { ok: true, value }
    : { ok: false, error: `必须是 ${options.join(" / ")} 之一` };

export const SETTING_VALIDATORS: Record<keyof SystemSettings, Validator> = {
  site_title: str(60),
  default_theme: oneOf(THEMES),
  default_accent: (value) =>
    typeof value === "string" && HEX_RE.test(value.trim())
      ? { ok: true, value: value.trim().toLowerCase() }
      : { ok: false, error: "必须是 #rrggbb 颜色" },
  default_background: oneOf(BACKGROUNDS),
  announcement: str(300, true),
  send_max_recipients: int(1, 200),
  send_user_hourly: int(1, 1000),
  send_user_daily: int(1, 10000),
  send_from_hourly: int(1, 1000),
  send_from_daily: int(1, 10000),
  auto_register_enabled: (value) =>
    typeof value === "boolean" ? { ok: true, value } : { ok: false, error: "必须是布尔值" },
  auto_register_daily_cap: int(0, 10000),
  unknown_recipient_daily_cap: int(0, 100000),
  default_forward_address: (value) => {
    if (typeof value !== "string") return { ok: false, error: "必须是文本" };
    const v = value.trim().toLowerCase();
    if (v && !EMAIL_RE.test(v)) return { ok: false, error: "邮箱地址不正确" };
    return { ok: true, value: v };
  }
};

export const PUBLIC_SETTING_KEYS: (keyof SystemSettings)[] = [
  "site_title", "default_theme", "default_accent", "default_background", "announcement"
];

/** Read all settings, falling back to defaults. Safe before migration runs. */
export async function getSettings(env: Env): Promise<SystemSettings> {
  const settings = { ...SETTING_DEFAULTS };
  try {
    const rows = await env.DB.prepare("SELECT key, value FROM settings")
      .all<{ key: string; value: string }>();
    for (const row of rows.results || []) {
      if (!(row.key in SETTING_VALIDATORS)) continue;
      try {
        const parsed = JSON.parse(row.value);
        const result = SETTING_VALIDATORS[row.key as keyof SystemSettings](parsed);
        if (result.ok) {
          (settings as Record<string, unknown>)[row.key] = result.value;
        }
      } catch { /* ignore malformed stored value */ }
    }
  } catch { /* table may not exist yet during first deploy */ }
  return settings;
}

export async function saveSettings(
  env: Env, patch: Record<string, unknown>
): Promise<{ settings: SystemSettings } | { error: string }> {
  const entries: [string, unknown][] = [];
  for (const [key, value] of Object.entries(patch)) {
    const validator = SETTING_VALIDATORS[key as keyof SystemSettings];
    if (!validator) return { error: `未知配置项：${key}` };
    const result = validator(value);
    if (!result.ok) return { error: `${key} ${result.error}` };
    entries.push([key, result.value]);
  }
  const now = new Date().toISOString();
  await env.DB.batch(entries.map(([key, value]) => env.DB.prepare(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).bind(key, JSON.stringify(value), now)));
  return { settings: await getSettings(env) };
}
