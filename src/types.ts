export interface Env {
  DB: D1Database;
  MAIL_BUCKET: R2Bucket;
  ASSETS: Fetcher;
  ADMIN_TOKEN: string;
  RESEND_API_KEY?: string;
  CF_API_TOKEN?: string;
  CF_ZONE_ID?: string;
  WORKER_NAME?: string;
  APP_NAME?: string;
  MAX_ATTACHMENT_BYTES?: string;
}

export interface EmailRecord {
  id: string;
  message_id: string | null;
  envelope_from: string;
  envelope_to: string;
  header_from: string | null;
  header_to: string | null;
  cc: string | null;
  reply_to: string | null;
  subject: string | null;
  text_body: string | null;
  html_body: string | null;
  received_at: string;
  message_date: string | null;
  raw_key: string;
  status: "unread" | "read" | "archived" | "spam" | "trashed";
  deleted_at: string | null;
  processing_status: "stored" | "partial" | "failed";
  size_bytes: number;
  error_message: string | null;
}
