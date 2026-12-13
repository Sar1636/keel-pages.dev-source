# Keel: public website (Cloudflare Worker `keel-pages-dev`)

Live at **https://keel-pages-dev.t-shele.workers.dev**

This repository holds only the public edge of Keel: one page (the dashboard, with a Public visitor / Member
switch and synthetic data) and the Cloudflare Worker that forwards app traffic to the Keel back end. The Keel engine, models, data pipeline and infrastructure code
are kept in a separate private repository and are not published here.

```
browser ──HTTPS──▶ keel-pages-dev.t-shele.workers.dev (Cloudflare edge, free plan)
                    ├─ /                                   the one page: dashboard, Public/Member switch (public/index.html)
                    ├─ /dashboard, /demo/                  redirect to / (to /app/dashboard once the back end is connected)
                    ├─ /model                              how the model learns and what Keel saves (public/model.html)
                    ├─ /app/*, /auth/*, /v1/*, /consent/*  forwarded to the Keel back end in Australia
                    └─ /v1/admin/*, /docs, /openapi.json   blocked at the edge (404)
```

- **Deploy:** Cloudflare Workers Builds deploys every push to `main`. Root directory `/`, build command empty,
  deploy command `npx wrangler deploy`.
- **Worker secrets** (set in Cloudflare, never in this repo): `KEEL_API_ORIGIN`, `KEEL_EDGE_SECRET`.
  Until they are set, the home page works and other app pages show "not configured yet".
- **Security headers:** `public/_headers` and `src/index.js` (no-store on app traffic, frame and content-type
  protections, `Referrer-Policy: same-origin`).
- **Accessibility:** checked with axe-core against WCAG 2.2 AA; the menu follows the WAI-ARIA disclosure-navigation pattern.

Run locally: `npm install && npx wrangler dev`.

All rights reserved. Viewing this code does not grant a licence to use it.
