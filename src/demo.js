// Live demo scan (free): the page asks this Worker to start a scan, the Worker starts the "demo-scan" GitHub
// Actions workflow, the job scans a SYNTHETIC NDIS provider with the real engine and posts the result back here
// (signed), and the page polls for it. No uploads are accepted and nothing but the scan result is stored (KV, 1 hour).
//
// Needs (all optional: until they exist, every route answers 503 "demo_not_configured" and the site works as before):
//   KV binding        DEMO
//   Worker secrets    GITHUB_DISPATCH_TOKEN (fine-grained, "Actions: read and write" on the code repo only)
//                     DEMO_CALLBACK_SECRET  (same value as the GitHub repository secret of that name)
//   Worker variables  DEMO_REPO (default Sar1636/keel-pages.dev), DEMO_DAILY_CAP (default 30), DEMO_PER_VISITOR (default 3)
//
// Hosted engine (optional, preferred when set): BACKEND_URL (variable, e.g. https://keel-api.onrender.com) and BACKEND_KEY
// (secret, the API's KEEL_API_KEY). The scan then runs on the hosted Keel API (real engine, database and encryption, synthetic
// books only) and the page polls this Worker, which asks the API. If the API is asleep or down, the GitHub path above is the fallback.

const PROFILES = new Set(["tidy", "typical", "messy"]);
const ID = /^[a-f0-9]{24}$/;
const TTL = 3600;                              // results are deleted after one hour
const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: HEADERS });

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const unhex = (s) => Uint8Array.from(s.match(/../g) || [], (h) => parseInt(h, 16));
const enc = new TextEncoder();

async function sha256Hex(text) {
  return hex(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}

async function verify(secret, scanId, bodyText, sigHex) {
  if (!/^[a-f0-9]{64}$/.test(sigHex || "")) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", key, unhex(sigHex), enc.encode(scanId + "." + bodyText));
}

async function count(kv, key, add, ttl) {         // a small counter in KV (not atomic: the cap is approximate)
  const n = parseInt((await kv.get(key)) || "0", 10) || 0;
  if (add) await kv.put(key, String(n + add), { expirationTtl: ttl });
  return n;
}

const backendOn = (env) => Boolean(env.BACKEND_URL && env.BACKEND_KEY);
const backendFetch = (env, path, init = {}, ms = 20000) =>
  fetch(String(env.BACKEND_URL).trim().replace(/\/+$/, "") + path, {
    ...init,
    headers: { "X-Keel-Key": String(env.BACKEND_KEY).trim(), "Content-Type": "application/json", Accept: "application/json",
               "User-Agent": "keel-demo-worker", ...(init.headers || {}) },
    signal: AbortSignal.timeout(ms),
  });

async function startOnBackend(env, profile) {          // returns the API's scan id, or null if it could not be started
  try {
    const res = await backendFetch(env, "/v1/demo/scan", { method: "POST", body: JSON.stringify({ profile }) });
    if (!res.ok) return null;
    const d = await res.json();
    return /^[a-f0-9]{8,32}$/.test(d.scan_id || "") ? d.scan_id : null;
  } catch { return null; }                              // asleep, timed out or unreachable
}

async function start(request, env, url) {
  if (request.headers.get("Origin") !== url.origin) return json({ error: "bad_origin" }, 403);
  if (Number(request.headers.get("Content-Length") || 0) > 512) return json({ error: "too_large" }, 413);
  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400); }
  const profile = body && body.profile;
  if (!PROFILES.has(profile)) return json({ error: "bad_profile" }, 400);

  const day = new Date().toISOString().slice(0, 10);
  const cap = parseInt(env.DEMO_DAILY_CAP || "30", 10);
  const perVisitor = parseInt(env.DEMO_PER_VISITOR || "3", 10);
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const visitorKey = `v:${day}:${(await sha256Hex(day + "|" + ip)).slice(0, 20)}`;   // hashed, expires with the day
  if ((await count(env.DEMO, `d:${day}`, 0)) >= cap) return json({ error: "daily_limit" }, 429);
  if ((await count(env.DEMO, visitorKey, 0)) >= perVisitor) return json({ error: "visitor_limit" }, 429);

  const id = hex(crypto.getRandomValues(new Uint8Array(12)));
  if (backendOn(env)) {
    const sid = await startOnBackend(env, profile);
    if (sid) {
      await env.DEMO.put(`scan:${id}`, JSON.stringify({ status: "queued", profile, v: visitorKey, sid }), { expirationTtl: TTL });
      await count(env.DEMO, `d:${day}`, 1, 172800);
      await count(env.DEMO, visitorKey, 1, 172800);
      return json({ scan_id: id, status: "queued", engine: "hosted" }, 202);
    }
    if (!env.GITHUB_DISPATCH_TOKEN) return json({ error: "could_not_start" }, 502);   // no fallback configured
  }
  await env.DEMO.put(`scan:${id}`, JSON.stringify({ status: "queued", profile, v: visitorKey }), { expirationTtl: TTL });
  const repo = env.DEMO_REPO || "Sar1636/keel-pages.dev";
  const res = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/demo-scan.yml/dispatches`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${String(env.GITHUB_DISPATCH_TOKEN).trim()}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "keel-demo-worker",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ref: "main", inputs: { scan_id: id, profile } }),
  });
  if (!res.ok) {
    await env.DEMO.delete(`scan:${id}`);
    // only GitHub's status code is passed on (401 = token wrong or expired, 403/404 = token lacks Actions access to the repo)
    return json({ error: "could_not_start", github_status: res.status }, 502);
  }
  await count(env.DEMO, `d:${day}`, 1, 172800);
  await count(env.DEMO, visitorKey, 1, 172800);
  return json({ scan_id: id, status: "queued" }, 202);
}

async function refund(env, v) {
  const n = v ? parseInt((await env.DEMO.get(v)) || "0", 10) : 0;
  if (n > 0) await env.DEMO.put(v, String(n - 1), { expirationTtl: 172800 });
}

async function callback(request, env) {
  if (!env.DEMO_CALLBACK_SECRET) return json({ error: "demo_not_configured", missing: ["DEMO_CALLBACK_SECRET"] }, 503);
  const id = request.headers.get("X-Keel-Scan") || "";
  if (!ID.test(id)) return json({ error: "bad_request" }, 400);
  const text = await request.text();
  if (text.length > 65536) return json({ error: "too_large" }, 413);
  if (!(await verify(String(env.DEMO_CALLBACK_SECRET).trim(), id, text, request.headers.get("X-Keel-Signature")))) {
    return json({ error: "bad_signature" }, 401);
  }
  const known = await env.DEMO.get(`scan:${id}`);
  if (!known || JSON.parse(known).status !== "queued") return json({ error: "unknown_scan" }, 404);   // one answer per scan
  let payload;
  try { payload = JSON.parse(text); } catch { return json({ error: "bad_request" }, 400); }
  const out = payload.status === "done" ? { status: "done", result: payload.result } : { status: "failed" };
  if (out.status === "failed") await refund(env, JSON.parse(known).v);   // a failed scan does not count towards the visitor's limit
  await env.DEMO.put(`scan:${id}`, JSON.stringify(out), { expirationTtl: TTL });
  return json({ ok: true });
}

async function status(env, id) {
  const v = await env.DEMO.get(`scan:${id}`);
  if (!v) return json({ error: "not_found" }, 404);          // unknown, or deleted after an hour
  const rec = JSON.parse(v);
  if (rec.sid && rec.status === "queued" && backendOn(env)) {   // a scan running on the hosted engine
    try {
      const res = await backendFetch(env, `/v1/demo/scan/${rec.sid}`, {}, 8000);
      if (res.ok) {
        const d = await res.json();
        if (d.status === "done" || d.status === "failed") {
          const out = d.status === "done" ? { status: "done", result: d.result } : { status: "failed" };
          if (out.status === "failed") await refund(env, rec.v);
          await env.DEMO.put(`scan:${id}`, JSON.stringify(out), { expirationTtl: TTL });
          return json(out);
        }
      } else if (res.status === 404) {                           // the API restarted and forgot this scan
        await refund(env, rec.v);
        const out = { status: "failed" };
        await env.DEMO.put(`scan:${id}`, JSON.stringify(out), { expirationTtl: TTL });
        return json(out);
      }
    } catch { /* still waking up: keep waiting */ }
    return json({ status: "queued" });
  }
  return new Response(v, { headers: HEADERS });
}

async function warm(env, ctx) {                       // wake the hosted API when someone opens the page (free hosts sleep when idle)
  if (!backendOn(env) || !env.DEMO) return json({ warming: false });
  if (!(await env.DEMO.get("warm"))) {
    await env.DEMO.put("warm", "1", { expirationTtl: 300 });          // at most one wake-up call every five minutes
    const ping = backendFetch(env, "/health", {}, 90000).catch(() => {});
    if (ctx && ctx.waitUntil) ctx.waitUntil(ping);
  }
  return json({ warming: true });
}

export async function handleDemo(request, env, url, ctx) {
  if (url.pathname === "/api/demo-scan/warm" && request.method === "GET") return warm(env, ctx);
  const need = backendOn(env) ? [["DEMO", env.DEMO]]
    : [["DEMO", env.DEMO], ["GITHUB_DISPATCH_TOKEN", env.GITHUB_DISPATCH_TOKEN], ["DEMO_CALLBACK_SECRET", env.DEMO_CALLBACK_SECRET]];
  const missing = need.filter(([, v]) => !v).map(([k]) => k);        // names only, never values
  if (missing.length) return json({ error: "demo_not_configured", missing }, 503);
  const p = url.pathname.replace(/\/+$/, "");
  if (p === "/api/demo-scan" && request.method === "POST") return start(request, env, url);
  if (p === "/api/demo-scan/callback" && request.method === "POST") return callback(request, env);
  const m = p.match(/^\/api\/demo-scan\/([a-f0-9]{24})$/);
  if (m && request.method === "GET") return status(env, m[1]);
  return json({ error: "not_found" }, 404);
}
