-- Backfill recipient addresses from already-received mail so they appear in
-- the admin mailbox list (unassigned). New inbound mail auto-registers its
-- recipient address in the email handler.
INSERT INTO email_addresses
  (id, address, enabled, note, created_at, routing_status, updated_at)
SELECT
  'auto-' || lower(envelope_to),
  lower(envelope_to),
  1,
  '自动发现（收到邮件时添加）',
  MIN(received_at),
  'manual',
  MIN(received_at)
FROM emails
WHERE envelope_to IS NOT NULL AND envelope_to <> ''
  AND NOT EXISTS (
    SELECT 1 FROM email_addresses
    WHERE lower(email_addresses.address) = lower(emails.envelope_to)
  )
GROUP BY lower(envelope_to);
