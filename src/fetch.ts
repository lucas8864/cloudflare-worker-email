import type { Env } from "./types";
import { handleApi } from "./api";

function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("referrer-policy", "no-referrer");
  headers.set("x-frame-options", "DENY");
  headers.set("content-security-policy",
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data: https: http:; connect-src 'self'; frame-src 'self' blob:; " +
    "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  return new Response(response.body, { status: response.status, headers });
}

// Shared by the Worker entry (src/index.ts) and the Pages advanced-mode
// entry (src/pages.ts, bundled to _worker.js). Static files are served via
// the ASSETS binding; in Pages advanced mode _worker.js receives every
// request, so non-/api paths must be passed through to env.ASSETS.
export async function fetchHandler(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) return withSecurityHeaders(await handleApi(request, env, ctx));
  return withSecurityHeaders(await env.ASSETS.fetch(request));
}
