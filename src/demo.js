// Live demo scan (free): the page asks this Worker to start a scan, the Worker starts the "demo-scan" GitHub
// Actions workflow, the job scans a SYNTHETIC NDIS provider with the real engine and posts the result back here
// (signed), and the page polls for it. No uploads are accepted and nothing but the scan result is stored (KV, 1 hour).
//
// Needs (all optional: until they exist, every route answers 503 "demo_not_configured" and the site works as before):
//   KV binding        DEMO
//   Worker secrets    GITHUB_DISPATCH_TOKEN (fine-grained, "Actions: read and write" on the code repo only)
//                     DEMO_CALLBACK_SECRET  (same value as the GitHub repository secret of that name)
//   Worker variables  DEMO_REPO (default Sar1636/keel-pages.dev), DEMO_DAILY_CAP (default 30), DEMO_PER_VISITOR (default 3)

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

async function callback(request, env) {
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
  if (out.status === "failed") {                              // a failed scan does not count towards the visitor's limit
    const v = JSON.parse(known).v;
    const n = v ? parseInt((await env.DEMO.get(v)) || "0", 10) : 0;
    if (n > 0) await env.DEMO.put(v, String(n - 1), { expirationTtl: 172800 });
  }
  await env.DEMO.put(`scan:${id}`, JSON.stringify(out), { expirationTtl: TTL });
  return json({ ok: true });
}

async function status(env, id) {
  const v = await env.DEMO.get(`scan:${id}`);
  if (!v) return json({ error: "not_found" }, 404);          // unknown, or deleted after an hour
  return new Response(v, { headers: HEADERS });
}

export async function handleDemo(request, env, url) {
  const missing = [["DEMO", env.DEMO], ["GITHUB_DISPATCH_TOKEN", env.GITHUB_DISPATCH_TOKEN], ["DEMO_CALLBACK_SECRET", env.DEMO_CALLBACK_SECRET]]
    .filter(([, v]) => !v).map(([k]) => k);                        // names only, never values
  if (missing.length) return json({ error: "demo_not_configured", missing }, 503);
  const p = url.pathname.replace(/\/+$/, "");
  if (p === "/api/demo-scan" && request.method === "POST") return start(request, env, url);
  if (p === "/api/demo-scan/callback" && request.method === "POST") return callback(request, env);
  const m = p.match(/^\/api\/demo-scan\/([a-f0-9]{24})$/);
  if (m && request.method === "GET") return status(env, m[1]);
  return json({ error: "not_found" }, 404);
}
