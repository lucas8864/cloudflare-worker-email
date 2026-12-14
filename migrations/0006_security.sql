-- CSRF/admin-session + catch-all anti-spam (P0 follow-up).
CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions(expires_at);

-- Recipient addresses that must be rejected at SMTP time without storage.
-- Deleting an auto-registered address can add it here so catch-all does
-- not recreate it on the next spam run.
CREATE TABLE IF NOT EXISTS rejected_addresses (
  id TEXT PRIMARY KEY,
  address TEXT NOT NULL UNIQUE COLLATE NOCASE,
  reason TEXT,
  created_at TEXT NOT NULL
);

-- The old default for the auto-register cap was 0 (unlimited). If that
-- value was saved, move it to the new sane default; admins can raise it
-- (or set 0 again deliberately) in system settings afterwards.
UPDATE settings SET value = '20'
 WHERE key = 'auto_register_daily_cap' AND value = '0';
