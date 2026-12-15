import { fetchHandler } from "./fetch";

// Cloudflare Pages advanced mode entry (_worker.js): serves the full
// admin UI + /api. Pages does not support the email() handler, so inbound
// mail still needs a Worker as the Email Routing "Send to a Worker" target.
export default { fetch: fetchHandler };
