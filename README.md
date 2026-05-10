# Atcon Website

Production-grade clone of `shining-skills-826753.framer.app` with a self-hosted Payload v3 CMS, deployed to Azure.

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│ Static frontend (Framer extract — public/*.html)         │
│   index.html · insights.html · career.html · contact-us · │
│   privacy-policy · insights/<slug>.html × 7              │
└────────────┬──────────────────────┬───────────────────────┘
             │ form submit          │ fetch /api/insights
             │ (intercepted by JS)  │ (live hydration)
             ▼                      ▼
┌──────────────────────────────────────────────────────────┐
│ Next.js shell (one app, multiple route groups)            │
│   /admin/*       ← Payload admin UI                       │
│   /api/...       ← Payload REST + GraphQL                 │
│   /api/forms/*   ← form intake handlers                   │
└────────────┬──────────────────────────────────────────────┘
             ▼
┌──────────────────────────────────────────────────────────┐
│ Payload v3                                                │
│   Insights · Pages · Media · Users · SiteSettings global │
│   FormSubmissions · CareerApplications                    │
└────────────┬──────────────────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────────────────┐
│ Postgres (prod) / SQLite (local dev)                      │
│ Azure Blob Storage — CV uploads + Payload media          │
└──────────────────────────────────────────────────────────┘
```

The static frontend is byte-identical to the original Framer build. Payload provides the data backend; small client-side scripts (`public/_cms/*.js`) intercept form submits and live-hydrate insight cards without touching DOM structure.

## Local development

```bash
npm install
npm run dev                  # Next.js + Payload on http://localhost:3000
```

| URL | Purpose |
|---|---|
| `/` | Static homepage |
| `/insights` | Static listing, live-hydrated from Payload |
| `/insights/<slug>` | 7 static detail pages |
| `/career` | Static form, intercepted → `/api/forms/career` |
| `/contact-us` | Static form, intercepted → `/api/forms/contact` |
| `/privacy-policy` | Static |
| `/admin` | Payload admin UI |
| `/api/...` | Payload REST + form intake |

First visit to `/admin` prompts you to create the initial admin user.

## Environment

Copy `.env.example` → `.env.local` and fill in. Required:

```env
PAYLOAD_SECRET=<openssl rand -hex 32>
DATABASE_URI=file:./payload.db          # local; replace with Postgres in prod
```

Optional (production career-form flow):

```env
AZURE_STORAGE_ACCOUNT=...
AZURE_STORAGE_KEY=...
AZURE_STORAGE_CONTAINER=cvs

PG_HOST=...
PG_DATABASE=atcon
PG_USER=...
PG_PASSWORD=...
PG_SSL=true
```

When Azure / Postgres vars are missing locally, the career-form route gracefully skips Blob upload + Postgres insert and writes to Payload only.

## Scripts

```bash
npm run dev                  # dev server
npm run build                # production build
npm run start                # serve production build
npm run lint                 # next lint
npm run generate:importmap   # regenerate Payload admin import map after collection changes
npm run generate:types       # regenerate payload-types.ts
```

## Project layout

```
public/                      # Framer extract (the actual site — byte-identical to source)
  _cms/forms.js              # contact + career form interceptors
  _cms/hydrate-insights.js   # live insights hydration
  staticwebapp.config.json   # Azure SWA routing config
src/
  app/(payload)/             # Payload admin + API route group
  collections/               # Payload collection configs
  globals/                   # Payload globals (SiteSettings)
  lib/                       # azure.ts (Blob), postgres.ts (pg pool + sha256)
  payload.config.ts          # Payload root config
next.config.ts               # withPayload + rewrites for clean URLs
```

## Deployment (Azure)

- **Static frontend**: Azure Static Web Apps (free tier)
- **Backend (Payload + Next.js routes)**: Azure Container Apps, linked to SWA
- **Database**: Azure Database for PostgreSQL Flexible Server (Burstable B1ms)
- **Media + CVs**: Azure Blob Storage (private container, Defender for Storage scans uploaded blobs)

`public/staticwebapp.config.json` defines clean-URL rewrites for the static side.
