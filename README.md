# Keel: public website (Cloudflare Worker `keel-pages-dev`)

Live at **https://keel-pages-dev.t-shele.workers.dev**

This repository holds only the public edge of Keel: the landing page, the shared menu and the Cloudflare Worker
that forwards app traffic to the Keel back end. The Keel engine, models, data pipeline and infrastructure code
are kept in a separate private repository and are not published here.

```
browser ──HTTPS──▶ keel-pages-dev.t-shele.workers.dev (Cloudflare edge, free plan)
                    ├─ /                                   landing page (public/)
                    ├─ /demo/                              dashboard demo, one file, synthetic data (public/demo/)
                    ├─ /app/*, /auth/*, /v1/*, /consent/*  forwarded to the Keel back end in Australia
                    └─ /v1/admin/*, /docs, /openapi.json   blocked at the edge (404)
```

- **Deploy:** Cloudflare Workers Builds deploys every push to `main`. Root directory `/`, build command empty,
  deploy command `npx wrangler deploy`.
- **Worker secrets** (set in Cloudflare, never in this repo): `KEEL_API_ORIGIN`, `KEEL_EDGE_SECRET`.
  Until they are set, the landing page and the dashboard demo work, `/dashboard` opens the demo, and other app
  pages show "not configured yet".
- **Security headers:** `public/_headers` and `src/index.js` (no-store on app traffic, frame and content-type
  protections, `Referrer-Policy: same-origin`).
- **Accessibility:** the menu follows the WAI-ARIA disclosure-navigation pattern (`public/menu.js`).

Run locally: `npm install && npx wrangler dev`.

All rights reserved. Viewing this code does not grant a licence to use it.
