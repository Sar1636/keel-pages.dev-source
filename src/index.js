// Keel edge (Cloudflare Workers, free plan).
import { handleDemo } from "./demo.js";
import { handlePilot } from "./pilot.js";
import { handleStatus } from "./status.js";

// Static pages come from ./public. Only public Keel API routes are proxied to Azure (Sydney);
// admin routes and API docs are never exposed here. Nothing is cached at the edge. The only thing stored is the
// synthetic demo scan result (KV, deleted after one hour; src/demo.js) and pilot sign-ups (src/pilot.js).
const PROXIED = [/^\/v1\//, /^\/consent\//, /^\/health$/, /^\/app(\/|$)/, /^\/auth\//];
// The signed-in web app (/app, /auth) needs its session cookie; the machine API never gets cookies.
const NEEDS_COOKIE = [/^\/app(\/|$)/, /^\/auth\//];
const DENY = [/^\/v1\/admin(\/|$)/i, /^\/docs/i, /^\/redoc/i, /^\/openapi\.json/i];
const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "same-origin",
};

export default {
  // Every 10 minutes (Cron Trigger, free): ping the back end so the free Render instance does not go to sleep and the first visitor
  // is not left waiting about a minute for it to wake. /health reads no data and is allowed without the edge secret.
  async scheduled(event, env, ctx) {
    if (!env.KEEL_API_ORIGIN) return;
    ctx.waitUntil(fetch(new URL("/health", String(env.KEEL_API_ORIGIN).trim()), { headers: { "User-Agent": "keel-edge-keepalive" } }).catch(() => {}));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (DENY.some((r) => r.test(url.pathname))) return new Response("Not found", { status: 404 });
    if (url.pathname.startsWith("/api/demo-scan")) return handleDemo(request, env, url, ctx);   // free live demo (src/demo.js)
    if (url.pathname.startsWith("/api/pilot")) return handlePilot(request, env, url);      // pilot sign-ups (src/pilot.js)
    if (url.pathname === "/api/status") return handleStatus(request, env);                  // system status (src/status.js)
    const backendReady = Boolean(env.KEEL_API_ORIGIN && env.KEEL_EDGE_SECRET);
    // One page for the site: the dashboard is the home page. Old links lead there; once the back end is
    // connected, /dashboard opens the signed-in app instead.
    if (["/demo", "/demo/", "/index.html"].includes(url.pathname)) return Response.redirect(new URL("/" + url.search, url), 301);
    if (["/dashboard", "/dashboard.html"].includes(url.pathname) || (!backendReady && url.pathname === "/app/dashboard")) {
      return Response.redirect(new URL(backendReady ? "/app/dashboard" : "/", url), 302);
    }
    if (!PROXIED.some((r) => r.test(url.pathname))) return env.ASSETS.fetch(request);
    if (!env.KEEL_API_ORIGIN || !env.KEEL_EDGE_SECRET) {
      return new Response("Keel edge is not configured yet", { status: 503 });
    }
    const target = new URL(url.pathname + url.search, env.KEEL_API_ORIGIN);
    const headers = new Headers(request.headers);
    if (!NEEDS_COOKIE.some((r) => r.test(url.pathname))) headers.delete("cookie");
    headers.delete("host");
    headers.set("X-Keel-Edge", env.KEEL_EDGE_SECRET);
    headers.set("X-Forwarded-Host", url.host);
    const hasBody = !["GET", "HEAD"].includes(request.method);
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? request.body : undefined,
      redirect: "manual",
    });
    const out = new Response(upstream.body, upstream); // streams, including Server-Sent Events
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) out.headers.set(k, v);
    out.headers.delete("server");
    // keep redirects (login -> /app) on the edge address rather than the origin
    const loc = out.headers.get("location");
    if (loc && loc.startsWith(env.KEEL_API_ORIGIN)) out.headers.set("location", loc.slice(env.KEEL_API_ORIGIN.length) || "/");
    return out;
  },
};
