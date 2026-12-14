PRAGMA foreign_keys = ON;

-- Web mailbox accounts (v2). Existing emails/addresses data is preserved:
-- new columns are nullable and existing addresses default to manual routing.
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_seen_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS sent_emails (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  from_address TEXT NOT NULL,
  to_addresses TEXT NOT NULL,
  cc_addresses TEXT,
  subject TEXT NOT NULL,
  text_body TEXT,
  html_body TEXT,
  provider TEXT NOT NULL DEFAULT 'resend',
  provider_id TEXT,
  status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'failed')),
  error_message TEXT,
  in_reply_to_email_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sent_emails_user_id ON sent_emails(user_id);
CREATE INDEX IF NOT EXISTS idx_sent_emails_from ON sent_emails(from_address);
CREATE INDEX IF NOT EXISTS idx_sent_emails_created_at ON sent_emails(created_at DESC);

ALTER TABLE email_addresses ADD COLUMN owner_user_id TEXT REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE email_addresses ADD COLUMN display_name TEXT;
ALTER TABLE email_addresses ADD COLUMN forward_to TEXT;
ALTER TABLE email_addresses ADD COLUMN routing_rule_id TEXT;
ALTER TABLE email_addresses ADD COLUMN routing_status TEXT NOT NULL DEFAULT 'manual'
  CHECK (routing_status IN ('synced', 'manual', 'error'));
ALTER TABLE email_addresses ADD COLUMN routing_error TEXT;
ALTER TABLE email_addresses ADD COLUMN updated_at TEXT;

CREATE INDEX IF NOT EXISTS idx_email_addresses_owner ON email_addresses(owner_user_id);
