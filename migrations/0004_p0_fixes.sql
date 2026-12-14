-- P0 fixes:
-- 1. Migration 0003 backfilled addresses with ids like 'auto-<address>',
--    which the address API route could not match, so those addresses could
--    not be assigned/disabled/forwarded/deleted. Rewrite them as UUIDs.
--    (No table references email_addresses.id, so this breaks nothing.)
-- 2. Message-ID dedupe was global, so the same mail sent to two local
--    recipients was only stored for the first. Dedupe per recipient.

UPDATE email_addresses
SET id =
  lower(hex(randomblob(4))) || '-' ||
  lower(hex(randomblob(2))) || '-4' ||
  substr(lower(hex(randomblob(2))), 2) || '-' ||
  substr('89ab', abs(random()) % 4 + 1, 1) ||
  substr(lower(hex(randomblob(2))), 2) || '-' ||
  lower(hex(randomblob(6)))
WHERE id LIKE 'auto-%';

DROP INDEX IF EXISTS idx_emails_message_id;

CREATE UNIQUE INDEX IF NOT EXISTS idx_emails_recipient_message_id
  ON emails(lower(envelope_to), message_id)
  WHERE message_id IS NOT NULL AND message_id <> '';
