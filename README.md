# Aura9 Malaysia — dental instruments catalogue store

Catalogue website for stainless-steel dental, surgical, orthodontic and laboratory hand instruments (Aura9 mark, made in Sialkot), sold to clinics, labs and students in Malaysia. Visible MYR prices, an enquiry cart and **WhatsApp checkout**; online payment comes later.

- Rules for contributors and AI sessions: [`CLAUDE.md`](CLAUDE.md)
- Full brief: [`docs/brief.md`](docs/brief.md) · Architecture & data schema: [`docs/architecture.md`](docs/architecture.md)

> Status: **Phase 1 — Foundation** (layout, config, tooling). Catalogue data arrives in Phase 2.

## Stack

Next.js 16 (App Router, Cache Components, Turbopack) · TypeScript strict · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage) · Zustand · Playwright · Lighthouse CI · GitHub Actions.

## Setup

Requirements: Node.js ≥ 20.9 (CI uses 22), npm.

```bash
npm install
cp .env.example .env.local   # fill in values (see comments in the file)
npm run dev                  # http://localhost:3000
```

| Command                           | What it does                                                                                 |
| --------------------------------- | -------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Dev server                                                                                   |
| `npm run build` / `npm start`     | Production build / serve it                                                                  |
| `npm run lint`                    | ESLint                                                                                       |
| `npm run typecheck`               | Generate route types + `tsc --noEmit`                                                        |
| `npm run format` / `format:check` | Prettier (with Tailwind class sorting)                                                       |
| `npm run test:e2e`                | Playwright smoke tests against the production build (`npx playwright install chromium` once) |
| `npm run lhci`                    | Lighthouse CI on the production build (mobile)                                               |

## Changing the brand, WhatsApp number or contact details

Everything lives in **one file**: [`src/config/site.ts`](src/config/site.ts) — site name, domain, WhatsApp number (E.164 without `+`), phone, email, address, legal entity, SSM and MDA numbers, social links, accent colour (`teal` / `navy`) and the promo bar. Empty values and `TODO:` values are hidden from the site automatically. Then swap the files in `public/brand/` and `src/app/icon.svg`.

To change the promo bar message, edit `promoBar` and **change its `id`** so visitors who dismissed the old one see the new one.

## Adding or editing a product

_Phase 4b: via the admin portal at `/admin`. Until then, catalogue data is managed with the SQL scripts in `scripts/sql/` (Phase 2)._

## Database (Supabase)

_Phase 2._ All schema changes are numbered SQL scripts in `scripts/sql/`, run manually in the Supabase SQL Editor in order. See `scripts/sql/README.md`.

## Deploying

**Vercel (default).** Import the repo, set the env vars from `.env.example`, set the function region to **Singapore (`sin1`)**. Vercel's free Hobby plan is for non-commercial use only — this store needs **Vercel Pro**.

**Self-hosted alternative.** Any Node ≥ 20.9 VPS (ideally in Singapore): `npm ci && npm run build && npm start` behind Nginx/Caddy with HTTPS, managed by systemd or PM2. The Next.js cache lives on local disk, so on-demand revalidation works on a single instance.

**Supabase.** Create the project in **Singapore (`ap-southeast-1`)**. Free-tier projects pause after a period of inactivity — use the Pro plan for production (or keep it active).

## Search engines, sitemaps and feeds

_Phase 5/8._ Submit `https://<domain>/sitemap.xml` in Google Search Console and Bing Webmaster Tools; add `/feeds/google-merchant.xml` in Merchant Center and `/feeds/meta-catalog.csv` in Meta Commerce Manager / TikTok catalogue.
