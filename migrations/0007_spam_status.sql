-- Allow status='spam' (batch mark-as-spam). SQLite cannot alter a CHECK
-- constraint, so rebuild the emails table and recreate its indexes.
PRAGMA foreign_keys = OFF;
CREATE TABLE emails_new (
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
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived', 'spam')),
  processing_status TEXT NOT NULL DEFAULT 'stored' CHECK (processing_status IN ('stored', 'partial', 'failed')),
  size_bytes INTEGER NOT NULL DEFAULT 0,
  error_message TEXT
);
INSERT INTO emails_new SELECT * FROM emails;
DROP TABLE emails;
ALTER TABLE emails_new RENAME TO emails;
CREATE INDEX IF NOT EXISTS idx_emails_received_at ON emails(received_at DESC);
CREATE INDEX IF NOT EXISTS idx_emails_status ON emails(status);
CREATE INDEX IF NOT EXISTS idx_emails_envelope_to ON emails(envelope_to);
CREATE INDEX IF NOT EXISTS idx_emails_envelope_from ON emails(envelope_from);
CREATE UNIQUE INDEX IF NOT EXISTS idx_emails_recipient_message_id
  ON emails(lower(envelope_to), message_id)
  WHERE message_id IS NOT NULL AND message_id <> '';
PRAGMA foreign_keys = ON;
