# Aura9 Malaysia — dental instruments catalogue store

Catalogue website for stainless-steel dental, surgical, orthodontic and laboratory hand instruments (Aura9 mark, made in Sialkot), sold to clinics, labs and students in Malaysia. Visible MYR prices, an enquiry cart and **WhatsApp checkout**; online payment comes later.

- Rules for contributors and AI sessions: [`CLAUDE.md`](CLAUDE.md)
- Full brief: [`docs/brief.md`](docs/brief.md) · Architecture & data schema: [`docs/architecture.md`](docs/architecture.md)

> Status: **Phase 4b complete** — admin portal at `/admin` (products, photos, prices & stock, categories, kits, enquiries + CSV, promotions, redirects, settings). Next: Phase 5 SEO layer.

## Stack

Next.js 16 (App Router, Cache Components, Turbopack) · TypeScript strict · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage) · Zustand · Playwright · Lighthouse CI · GitHub Actions.

## Setup

Requirements: Node.js 22 LTS recommended (≥ 20.9 works; supabase-js is dropping Node 20), npm.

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

Everything lives in **one file**: [`src/config/site.ts`](src/config/site.ts) — site name, domain, WhatsApp number (E.164 without `+`), phone, email, address, legal entity, SSM and MDA numbers, social links, accent colour (`teal` / `navy`) and the promo bar. Empty values and `TODO:` values are hidden from the site automatically. Then swap the files in `public/brand/` and `src/app/icon.svg`. The WhatsApp number can also be overridden without a deploy via the `whatsapp_number` row in `site_settings`.

To change the promo bar message, edit `promoBar` and **change its `id`** so visitors who dismissed the old one see the new one.

## Adding or editing a product

Use the admin portal at `/admin` — see [docs/admin-guide.md](docs/admin-guide.md). Every save updates the live site immediately.

## Importing the PDF catalogue

1. Put the catalogue at `data/catalogue.pdf` (the `data/` folder is gitignored).
2. `npm run catalogue:extract` writes `data/import-draft.json` and `data/import-draft.csv`. Each product code comes with its figure number, labels, the proposed name, slug and category, a confidence level and flags.
3. Review the CSV. Set `include` to `no` for rows you don't want, and fix names or categories.
4. Do a dry run: `npm run catalogue:push -- --csv` (or without `--csv` to use the JSON).
5. Insert: `npm run catalogue:push -- --csv --yes`. Products are added **unpublished**, with no price. Existing SKUs and slugs are always skipped, so your edited rows are never overwritten.

## Database (Supabase)

All schema changes are numbered SQL scripts in [`scripts/sql/`](scripts/sql/README.md), run by hand, in order, in the Supabase SQL Editor. The site reads the catalogue with the publishable (anon) key under RLS. The secret key is used only by server code and the import script.

Catalogue reads are cached as one snapshot (tag `catalog`). After a change in Supabase, refresh the live site with:

```bash
curl -X POST https://<domain>/api/revalidate -H "Authorization: Bearer $REVALIDATE_SECRET"
```

The admin portal does this automatically on every save (Phase 4b).

**Build behaviour:**

- If Supabase is configured but unreachable, `npm run build` fails on purpose, so an empty shop is never deployed.
- If the Supabase variables are not set (for example in CI), the site builds with the fallback category list and no products.

## Deploying

**Vercel (default).** Import the repo, set the env vars from `.env.example`, set the function region to **Singapore (`sin1`)**. Vercel's free Hobby plan is for non-commercial use only — this store needs **Vercel Pro**.

**Self-hosted alternative.** Any Node ≥ 20.9 VPS (ideally in Singapore): `npm ci && npm run build && npm start` behind Nginx/Caddy with HTTPS, managed by systemd or PM2. The Next.js cache lives on local disk, so on-demand revalidation works on a single instance.

**Supabase.** Create the project in **Singapore (`ap-southeast-1`)**. Free-tier projects pause after a period of inactivity — use the Pro plan for production (or keep it active).

## Search engines, sitemaps and feeds

_Phase 5/8._ Submit `https://<domain>/sitemap.xml` in Google Search Console and Bing Webmaster Tools; add `/feeds/google-merchant.xml` in Merchant Center and `/feeds/meta-catalog.csv` in Meta Commerce Manager / TikTok catalogue.
