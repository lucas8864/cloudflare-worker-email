import type { Env } from "./types";
import { handleApi } from "./api";
import { handleIncomingEmail } from "./email/handler";
import { purgeExpiredTrash } from "./trash";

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

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) return withSecurityHeaders(await handleApi(request, env, ctx));
    return withSecurityHeaders(await env.ASSETS.fetch(request));
  },

  async email(message: ForwardableEmailMessage, env: Env, ctx: ExecutionContext): Promise<void> {
    await handleIncomingEmail(message, env);
    ctx.waitUntil(purgeExpiredTrash(env).catch(() => {}));
  }
};
