// Standalone single-file Worker entry (deploy/worker/_worker.js):
// UI assets embedded as text so it deploys without an ASSETS binding.
// Regenerate with: npm run bundles
// @ts-ignore text imports via esbuild loader
import indexHtml from "../public/index.html";
// @ts-ignore
import appJs from "../public/app.js";
// @ts-ignore
import stylesCss from "../public/styles.css";
// @ts-ignore
import appearanceJs from "../public/appearance-init.js";
import type { Env } from "./types";
import { fetchHandler } from "./fetch";
import { handleIncomingEmail } from "./email/handler";
import { purgeExpiredTrash } from "./trash";

const ASSETS: Record<string, [string, string]> = {
  "/": [indexHtml, "text/html; charset=utf-8"],
  "/index.html": [indexHtml, "text/html; charset=utf-8"],
  "/app.js": [appJs, "text/javascript; charset=utf-8"],
  "/styles.css": [stylesCss, "text/css; charset=utf-8"],
  "/appearance-init.js": [appearanceJs, "text/javascript; charset=utf-8"],
};

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/") && !(env as { ASSETS?: unknown }).ASSETS) {
      const hit = ASSETS[url.pathname];
      if (!hit) return new Response("Not found", { status: 404 });
      return new Response(hit[0], { headers: { "content-type": hit[1] } });
    }
    return fetchHandler(request, env, ctx);
  },

  async email(message: ForwardableEmailMessage, env: Env, ctx: ExecutionContext): Promise<void> {
    await handleIncomingEmail(message, env);
    ctx.waitUntil(purgeExpiredTrash(env).catch(() => {}));
  }
};
