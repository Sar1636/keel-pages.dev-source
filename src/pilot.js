// Pilot sign-up and contact form (free): POST /api/pilot stores one sign-up in KV (binding DEMO, prefix "pilot:").
// GET /api/pilot/export returns all sign-ups as CSV, only with the header X-Keel-Admin = Worker secret PILOT_ADMIN_KEY.
// Limits: 5 sign-ups per visitor a day, 200 a day in total. Sign-ups are deleted after 400 days.
const HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: HEADERS });
const FIELDS = { name: 100, email: 200, org: 150, kind: 40, size: 40, interest: 40, msg: 1500 };
const KEEP = 400 * 86400;
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (t) => hex(await crypto.subtle.digest("SHA-256", enc.encode(t)));

async function bump(kv, key, max) {
  const n = parseInt((await kv.get(key)) || "0", 10) || 0;
  if (n >= max) return false;
  await kv.put(key, String(n + 1), { expirationTtl: 172800 });
  return true;
}

export async function sameSecret(a, b) {           // compare hashes so timing does not reveal the key
  if (!a || !b) return false;
  return (await sha("k|" + a)) === (await sha("k|" + b));
}

const cell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;   // stop spreadsheet formulas
  return '"' + s.replace(/"/g, '""') + '"';
};

async function submit(request, env, url) {
  if (request.headers.get("Origin") !== url.origin) return json({ error: "bad_origin" }, 403);
  if (Number(request.headers.get("Content-Length") || 0) > 4096) return json({ error: "too_large" }, 413);
  let d;
  try { d = await request.json(); } catch { return json({ error: "bad_request" }, 400); }
  if (!d || typeof d !== "object") return json({ error: "bad_request" }, 400);
  if (d.website) return json({ ok: true });                 // honeypot: bots fill the hidden field; pretend success
  const rec = {};
  for (const [k, max] of Object.entries(FIELDS)) {
    const v = typeof d[k] === "string" ? d[k].trim() : "";
    if (v.length > max) return json({ error: "bad_request" }, 400);
    rec[k] = v;
  }
  if (!rec.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(rec.email) || d.agree !== true) return json({ error: "bad_request" }, 400);
  const day = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if (!(await bump(env.DEMO, `pv:${day}:${(await sha(day + "|" + ip)).slice(0, 20)}`, 5))) return json({ error: "limit" }, 429);
  if (!(await bump(env.DEMO, `pd:${day}`, 200))) return json({ error: "limit" }, 429);
  rec.at = new Date().toISOString();
  rec.consent = "privacy page " + (env.PRIVACY_VERSION || "2026-12-19");
  const id = rec.at.replace(/\D/g, "").slice(0, 14) + "-" + hex(crypto.getRandomValues(new Uint8Array(4)));
  await env.DEMO.put(`pilot:${id}`, JSON.stringify(rec), { expirationTtl: KEEP });
  return json({ ok: true }, 201);
}

async function exportCsv(request, env) {
  if (!(await sameSecret(request.headers.get("X-Keel-Admin"), env.PILOT_ADMIN_KEY))) return json({ error: "unauthorised" }, 401);
  const cols = ["at", "name", "email", "org", "kind", "size", "interest", "msg", "consent"];
  const rows = [cols.join(",")];
  let cursor;
  do {
    const page = await env.DEMO.list({ prefix: "pilot:", cursor });
    for (const k of page.keys) {
      const v = await env.DEMO.get(k.name);
      if (v) { const r = JSON.parse(v); rows.push(cols.map((c) => cell(r[c])).join(",")); }
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return new Response(rows.join("\r\n") + "\r\n", { headers: {
    "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="keel-pilot-signups.csv"', "Cache-Control": "no-store" } });
}

export async function handlePilot(request, env, url) {
  if (!env.DEMO) return json({ error: "not_configured" }, 503);
  const p = url.pathname.replace(/\/+$/, "");
  if (p === "/api/pilot" && request.method === "POST") return submit(request, env, url);
  if (p === "/api/pilot/export" && request.method === "GET") return exportCsv(request, env);
  return json({ error: "not_found" }, 404);
}
