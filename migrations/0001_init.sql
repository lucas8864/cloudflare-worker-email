PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS emails (
  id TEXT PRIMARY KEY,
  message_id TEXT,
  envelope_from TEXT NOT NULL,
  envelope_to TEXT NOT NULL,
  header_from TEXT,
  header_to TEXT,
  cc TEXT,
  reply_to TEXT,
  subject TEXT,
  text_body TEXT,
  html_body TEXT,
  received_at TEXT NOT NULL,
  message_date TEXT,
  raw_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  processing_status TEXT NOT NULL DEFAULT 'stored' CHECK (processing_status IN ('stored', 'partial', 'failed')),
  size_bytes INTEGER NOT NULL DEFAULT 0,
  error_message TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_emails_message_id
  ON emails(message_id) WHERE message_id IS NOT NULL AND message_id <> '';
CREATE INDEX IF NOT EXISTS idx_emails_received_at ON emails(received_at DESC);
CREATE INDEX IF NOT EXISTS idx_emails_status ON emails(status);
CREATE INDEX IF NOT EXISTS idx_emails_envelope_to ON emails(envelope_to);
CREATE INDEX IF NOT EXISTS idx_emails_envelope_from ON emails(envelope_from);

CREATE TABLE IF NOT EXISTS attachments (
  id TEXT PRIMARY KEY,
  email_id TEXT NOT NULL REFERENCES emails(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  content_type TEXT,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  inline_content_id TEXT,
  r2_key TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attachments_email_id ON attachments(email_id);

CREATE TABLE IF NOT EXISTS email_addresses (
  id TEXT PRIMARY KEY,
  address TEXT NOT NULL UNIQUE,
  enabled INTEGER NOT NULL DEFAULT 1,
  note TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS email_rules (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  field TEXT NOT NULL CHECK (field IN ('from', 'to', 'subject', 'text')),
  operator TEXT NOT NULL CHECK (operator IN ('contains', 'equals', 'starts_with')),
  value TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('archive', 'mark_read', 'block')),
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS blocked_senders (
  id TEXT PRIMARY KEY,
  sender TEXT NOT NULL UNIQUE,
  reason TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  target_id TEXT,
  detail TEXT,
  created_at TEXT NOT NULL
);
