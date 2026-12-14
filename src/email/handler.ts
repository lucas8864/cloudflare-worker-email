import PostalMime from "postal-mime";
import type { Env } from "../types";
import { asIso, getId, safeFilename } from "../utils";
import { getSettings } from "../settings";

interface InboundMessage {
  from: string;
  to: string;
  raw: ReadableStream<Uint8Array>;
  headers: Headers;
  forward?: (to: string) => Promise<unknown>;
  setReject?: (reason: string) => void;
}

interface AddressConfig {
  enabled: number;
  forward_to: string | null;
}

async function maybeForward(
  message: InboundMessage, env: Env, config: AddressConfig | null
): Promise<void> {
  const target = config?.forward_to?.trim().toLowerCase();
  if (!target || target === message.to.trim().toLowerCase() || !message.forward) return;
  try {
    // Cloudflare only forwards to destination addresses verified in
    // Email Routing. A failure here must never lose the stored copy,
    // so it is logged and swallowed.
    await message.forward(target);
  } catch (error) {
    console.error("Forward failed", message.to, "->", target, error);
  }
}

function addressList(value: unknown): string | null {
  if (!value) return null;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export async function handleIncomingEmail(
  message: InboundMessage,
  env: Env
): Promise<void> {
  const recipient = message.to.trim().toLowerCase();
  const sender = message.from.trim().toLowerCase();

  // Reject list first: no storage, no forwarding, SMTP-level rejection so
  // dictionary spam to blocked addresses costs nothing.
  const rejected = await env.DB.prepare(
    "SELECT id FROM rejected_addresses WHERE lower(address) = ?"
  ).bind(recipient).first().catch(() => null);
  const blockedSender = await env.DB.prepare(
    "SELECT id FROM blocked_senders WHERE lower(sender) IN (?, ?)"
  ).bind(sender, sender.includes("@") ? `@${sender.split("@").pop()}` : sender)
    .first().catch(() => null);
  if (rejected || blockedSender) {
    message.setReject?.("Recipient rejected");
    return;
  }

  const addressConfig = await env.DB.prepare(
    "SELECT enabled, forward_to FROM email_addresses WHERE lower(address) = lower(?)"
  ).bind(message.to).first<AddressConfig>();
  // An explicitly disabled address is rejected even under a catch-all route.
  if (addressConfig && !addressConfig.enabled) {
    message.setReject?.("Mailbox disabled");
    return;
  }

  const id = getId();
  const receivedAt = new Date().toISOString();
  // Effective forwarding config; for a just-auto-registered address this is
  // the configured default. Forwarding itself happens only after the mail
  // is stored and deduped (see end of handler), never before.
  let effectiveConfig: AddressConfig | null = addressConfig;

  if (!addressConfig) {
    const settings = await getSettings(env);
    let registered = false;
    if (settings.auto_register_enabled) {
      let allowed = true;
      if (settings.auto_register_daily_cap > 0) {
        const row = await env.DB.prepare(
          `SELECT COUNT(*) AS count FROM email_addresses
           WHERE note = ? AND substr(created_at, 1, 10) = ?`
        ).bind("自动发现（收到邮件时添加）", receivedAt.slice(0, 10))
          .first<{ count: number }>();
        allowed = (row?.count || 0) < settings.auto_register_daily_cap;
      }
      if (allowed) {
        const forward = settings.default_forward_address &&
          settings.default_forward_address !== recipient
          ? settings.default_forward_address : null;
        const result = await env.DB.prepare(
          `INSERT INTO email_addresses
             (id, address, enabled, note, created_at, routing_status, updated_at, forward_to)
           SELECT ?, ?, 1, ?, ?, 'manual', ?, ?
           WHERE NOT EXISTS (
             SELECT 1 FROM email_addresses WHERE lower(address) = lower(?)
           )`
        ).bind(
          getId(), recipient, "自动发现（收到邮件时添加）", receivedAt, receivedAt,
          forward, recipient
        ).run();
        registered = (result.meta?.changes || 0) > 0;
        if (forward) effectiveConfig = { enabled: 1, forward_to: forward };
      }
    }
    if (!registered) {
      // Unknown recipient that was not auto-registered (disabled, or the
      // daily registration cap is hit): bound how much such mail is stored
      // per day so catch-all spam cannot fill D1/R2. 0 = unlimited.
      const cap = settings.unknown_recipient_daily_cap;
      if (cap > 0) {
        const row = await env.DB.prepare(
          `SELECT COUNT(*) AS count FROM emails
           WHERE substr(received_at, 1, 10) = ?
             AND lower(envelope_to) NOT IN (SELECT lower(address) FROM email_addresses)`
        ).bind(receivedAt.slice(0, 10)).first<{ count: number }>();
        if ((row?.count || 0) >= cap) {
          message.setReject?.("Too many messages to unknown recipients today");
          return;
        }
      }
    }
  }
  const rawKey = `raw/${receivedAt.slice(0, 10)}/${id}.eml`;

  // Buffer the raw message first: R2 put() rejects streams without a known
  // length, and a tee() branch has none. Inbound mail is size-capped by
  // Email Routing, so holding it in memory is acceptable here.
  const rawBuffer = await new Response(message.raw).arrayBuffer();
  const maxAttachmentBytes = Number(env.MAX_ATTACHMENT_BYTES || 15 * 1024 * 1024);

  const rawPut = env.MAIL_BUCKET.put(rawKey, rawBuffer, {
    httpMetadata: { contentType: "message/rfc822" },
    customMetadata: {
      envelopeFrom: message.from.slice(0, 250),
      envelopeTo: message.to.slice(0, 250)
    }
  });

  let parsed: Awaited<ReturnType<typeof PostalMime.parse>>;
  try {
    parsed = await PostalMime.parse(rawBuffer);
  } catch (error) {
    await rawPut;
    await env.DB.prepare(
      `INSERT INTO emails
       (id, envelope_from, envelope_to, received_at, raw_key, processing_status, error_message)
       VALUES (?, ?, ?, ?, ?, 'failed', ?)`
    ).bind(
      id, message.from, message.to, receivedAt, rawKey,
      error instanceof Error ? error.message.slice(0, 1000) : "MIME parse failed"
    ).run();
    await maybeForward(message, env, effectiveConfig);
    return;
  }

  const rawStored = await rawPut;

  const messageId = parsed.messageId?.trim() || null;
  if (messageId) {
    // Dedupe per recipient: the same mail addressed to two local mailboxes
    // must be stored (and forwarded) for each of them.
    const existing = await env.DB.prepare(
      `SELECT id FROM emails
       WHERE message_id = ? AND lower(envelope_to) = lower(?) LIMIT 1`
    ).bind(messageId, message.to).first<{ id: string }>();
    if (existing) {
      // True duplicate for this recipient: drop the raw copy just written
      // and do not forward a second time.
      await env.MAIL_BUCKET.delete(rawKey).catch(() => {});
      return;
    }
  }

  const headerFrom = parsed.from?.address || parsed.from?.name || null;
  const headerTo = addressList(parsed.to);
  const cc = addressList(parsed.cc);
  const replyTo = addressList(parsed.replyTo);
  const textBody = parsed.text || null;
  const htmlBody = typeof parsed.html === "string" ? parsed.html : null;

  let processingStatus: "stored" | "partial" = "stored";
  const attachmentRows: Array<{
    id: string; filename: string; contentType: string; size: number;
    contentId: string | null; key: string;
  }> = [];

  for (const attachment of parsed.attachments || []) {
    const content = attachment.content;
    const bytes = content instanceof Uint8Array
      ? content
      : new Uint8Array(content as ArrayBuffer);
    const filename = safeFilename(attachment.filename || "attachment.bin");
    if (bytes.byteLength > maxAttachmentBytes) {
      processingStatus = "partial";
      continue;
    }

    const attachmentId = getId();
    const key = `attachments/${receivedAt.slice(0, 10)}/${id}/${attachmentId}-${filename}`;
    await env.MAIL_BUCKET.put(key, bytes, {
      httpMetadata: { contentType: attachment.mimeType || "application/octet-stream" }
    });
    attachmentRows.push({
      id: attachmentId,
      filename,
      contentType: attachment.mimeType || "application/octet-stream",
      size: bytes.byteLength,
      contentId: attachment.contentId || null,
      key
    });
  }

  const statements: D1PreparedStatement[] = [
    env.DB.prepare(
      `INSERT INTO emails
       (id, message_id, envelope_from, envelope_to, header_from, header_to, cc, reply_to,
        subject, text_body, html_body, received_at, message_date, raw_key, status,
        processing_status, size_bytes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unread', ?, ?)`
    ).bind(
      id, messageId, message.from, message.to, headerFrom, headerTo, cc, replyTo,
      parsed.subject || "(无主题)", textBody, htmlBody, receivedAt,
      asIso(parsed.date),
      rawKey, processingStatus, rawStored?.size || 0
    )
  ];

  for (const attachment of attachmentRows) {
    statements.push(env.DB.prepare(
      `INSERT INTO attachments
       (id, email_id, filename, content_type, size_bytes, inline_content_id, r2_key, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      attachment.id, id, attachment.filename, attachment.contentType,
      attachment.size, attachment.contentId, attachment.key, receivedAt
    ));
  }

  try {
    await env.DB.batch(statements);
  } catch (error) {
    // Concurrent duplicate delivery can pass the check above and then hit
    // the (recipient, message_id) unique index. That is already-processed,
    // not a delivery failure: clean up the objects just written and return.
    const text = error instanceof Error ? error.message : String(error);
    if (/unique|constraint/i.test(text)) {
      await env.MAIL_BUCKET.delete(rawKey).catch(() => {});
      await Promise.all(
        attachmentRows.map((a) => env.MAIL_BUCKET.delete(a.key).catch(() => {}))
      );
      return;
    }
    throw error;
  }

  // Basic server-side rules. This MVP applies only archive/read actions;
  // blocking after SMTP acceptance is not represented as a delivery rejection.
  const rules = await env.DB.prepare(
    "SELECT field, operator, value, action FROM email_rules WHERE enabled = 1"
  ).all<{ field: string; operator: string; value: string; action: string }>();

  let status: "unread" | "read" | "archived" = "unread";
  const haystacks: Record<string, string> = {
    from: message.from.toLowerCase(),
    to: message.to.toLowerCase(),
    subject: (parsed.subject || "").toLowerCase(),
    text: (parsed.text || "").toLowerCase()
  };

  for (const rule of rules.results || []) {
    const haystack = haystacks[rule.field] || "";
    const needle = rule.value.toLowerCase();
    const matched = rule.operator === "equals" ? haystack === needle
      : rule.operator === "starts_with" ? haystack.startsWith(needle)
      : haystack.includes(needle);
    if (matched && rule.action === "archive") status = "archived";
    if (matched && rule.action === "mark_read" && status === "unread") status = "read";
  }

  if (status !== "unread") {
    await env.DB.prepare("UPDATE emails SET status = ? WHERE id = ?")
      .bind(status, id).run();
  }

  await maybeForward(message, env, effectiveConfig);
}
