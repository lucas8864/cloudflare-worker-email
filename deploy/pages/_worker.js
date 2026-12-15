// Cloudflare Pages frontend entry.
// Pages cannot run the email() handler, so receiving mail stays on the
// Worker. This file only serves the static UI and proxies /api/* to the
// deployed Worker configured via the WORKER_ORIGIN environment variable,
// e.g. WORKER_ORIGIN=https://cloudflare-worker-email.<subdomain>.workers.dev
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      if (!env.WORKER_ORIGIN) {
        return Response.json(
          { error: "WORKER_ORIGIN is not configured on this Pages project" },
          { status: 503 }
        );
      }
      const target = new URL(url.pathname + url.search, env.WORKER_ORIGIN);
      const headers = new Headers(request.headers);
      headers.delete("host");
      const response = await fetch(target, {
        method: request.method,
        headers,
        body: ["GET", "HEAD"].includes(request.method) ? undefined : await request.arrayBuffer(),
        redirect: "manual",
      });
      // Return as-is so Set-Cookie (session) reaches the browser.
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    }
    return env.ASSETS.fetch(request);
  },
};
