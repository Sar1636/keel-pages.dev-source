// System status: GitHub (status.yml) posts a signed summary every 6 hours; /status.html reads it.
// POST /api/status needs X-Keel-Signature = HMAC-SHA256(DEMO_CALLBACK_SECRET, "status." + body).
// GET is admin only: header X-Keel-Admin = Worker secret PILOT_ADMIN_KEY (the admin page /admin.html sends it).
import { sameSecret } from "./pilot.js";
const HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const json = (o, s = 200) => new Response(typeof o === "string" ? o : JSON.stringify(o), { status: s, headers: HEADERS });
const enc = new TextEncoder();
const unhex = (s) => Uint8Array.from(s.match(/../g) || [], (h) => parseInt(h, 16));

async function verify(secret, body, sig) {
  if (!/^[a-f0-9]{64}$/.test(sig || "")) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", key, unhex(sig), enc.encode("status." + body));
}

export async function handleStatus(request, env) {
  if (!env.DEMO) return json({ error: "not_configured" }, 503);
  if (request.method === "GET") {
    if (!(await sameSecret(request.headers.get("X-Keel-Admin"), env.PILOT_ADMIN_KEY))) return json({ error: "unauthorised" }, 401);
    const v = await env.DEMO.get("status:latest");
    return v ? json(v) : json({ error: "no_status_yet" }, 404);
  }
  if (request.method === "POST") {
    if (!env.DEMO_CALLBACK_SECRET) return json({ error: "not_configured" }, 503);
    const body = await request.text();
    if (body.length > 32768) return json({ error: "too_large" }, 413);
    if (!(await verify(String(env.DEMO_CALLBACK_SECRET).trim(), body, request.headers.get("X-Keel-Signature")))) {
      return json({ error: "bad_signature" }, 401);
    }
    try { JSON.parse(body); } catch { return json({ error: "bad_request" }, 400); }
    await env.DEMO.put("status:latest", body, { expirationTtl: 30 * 86400 });
    return json({ ok: true });
  }
  return json({ error: "not_found" }, 404);
}
