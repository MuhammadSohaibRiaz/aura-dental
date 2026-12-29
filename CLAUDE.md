@AGENTS.md

# CLAUDE.md — Aura9 dental instruments store (Malaysia)

Condensed project rules. The full original brief lives in `docs/brief.md`; read it when a rule here is unclear.

**Starting a new session? Read `docs/HANDOFF.md` first**: current status, the owner's decisions, what is left and how to test safely. Keep it up to date.

## Working style

- Work in phases (see `docs/brief.md` §9). At the end of each phase: build, typecheck, lint, test, Lighthouse, commit (conventional commits), then **stop** and summarise: done / next / what I need from the owner. Never jump ahead.
- If the brief conflicts with current best practice for the installed framework version, follow best practice and say what changed and why.
- Next.js here is **v16** (Cache Components on, Middleware renamed **Proxy** → `src/proxy.ts`). Check `node_modules/next/dist/docs/` before using an API you are unsure of.

## Business context

- Stainless-steel dental, surgical, orthodontic, implantology and lab hand instruments, made in Sialkot, Pakistan, sold under the **Aura9** brand. The instruments do **not** carry an Aura9 mark (owner, 29 Dec 2026): never write that they are marked or stamped. Stock held and dispatched in Malaysia by a partner.
- Buyers: dentists, clinics, orthodontists, oral surgeons, dental labs, students, purchasing managers. Malaysia first (Klang Valley), then SEA.
- Traffic: Meta/TikTok ads, Instagram outreach, clinic visits → mostly mobile. **WhatsApp is the primary conversion channel.**
- Catalogue store: visible MYR prices (or "Request quote" if empty), stock status, bulk tiers. Cart = **enquiry cart** → "Order on WhatsApp" (`wa.me/<n>?text=`) + email fallback. Real payments are Phase 7 only (cart must be built so a gateway can be added without a rewrite).
- Deals: `compareAtPrice` (strikethrough + % off), `/deals`, kits with bundle price, config-driven dismissible promo bar. **No fake timers, no fake "X viewing" widgets.**

## Single source of brand truth

- **All** brand/contact/currency/promo constants live in `src/config/site.ts`. Nothing else hard-codes site name, domain, phone, WhatsApp number, email, address, currency or MDA licence. Rebrand = edit that file + swap assets.
- Unknown facts are `TODO:` strings/empty values in config/data and get listed in phase summaries.

## Stack

- Next.js (App Router, TS strict) + Tailwind CSS v4 (tokens in `src/app/globals.css` `@theme`). npm.
- Supabase (Postgres + Auth + Storage), region `ap-southeast-1`. Public pages are prerendered; catalogue reads are server-only: one `'use cache'` snapshot `getCatalog()` (`cacheLife('max')`, tag `catalog`; plus `settings`, `redirects`) with plain selectors in `src/lib/catalog/queries.ts`. Admin saves call `/api/revalidate` (Bearer `REVALIDATE_SECRET`) → `revalidateTag(tag, 'max')`. **Never fetch catalogue data client-side.**
- RLS on every table. anon: `SELECT` published catalogue rows, `INSERT` enquiries only. Writes: authenticated admins in `admin_users` allowlist. Service-role key is server-only, never in the browser.
- Storage: public bucket `product-images`, path `products/<product-slug>/<filename>.webp`; admin-only uploads. Images → WebP, ≤1600px, EXIF stripped, slugified filenames. No Supabase paid image transforms; `next/image` does resizing.
- Site images: `product_images.storage_path` may also be `popular-products/<file>` (served from `public/`, cache-busted by a build fingerprint). Placeholder: `public/placeholders/default.svg` only. Placeholders never go into feeds or image sitemaps; admin flags "needs photo".
- Cart: Zustand persisted to localStorage (wrapped in try/catch); keep it Zod-free (it ships on every page via the header badge). `/cart` embeds a server-built price index; `POST /api/enquiries` re-prices server-side and saves with the anon key; WhatsApp opens in the click (no await before `window.open`). Search: client-side fuzzy (Fuse.js), `/search` is noindex.
- Performance budget: watch shared client JS (≈170 KB gz per page now). Measure regressions with a same-machine A/B against the previous commit; laptop Lighthouse runs vary ±3 points.
- Admin (`src/app/admin/(portal)`): every page and Server Action starts with `requireAdmin()` (Auth `getUser` + `is_admin()`); `src/proxy.ts` only refreshes `/admin` cookies. Mutations are Server Actions that end with `refreshPublicSite()` (`updateTag`). Slug renames/deletes write `redirects`; public product/category pages call `redirectIfMoved()` before `notFound()`. Admin page bodies are request-time inside the portal layout `<Suspense>`. Images are converted to WebP in the browser and uploaded with the admin session (storage RLS). Effective WhatsApp number/promo bar come from `getSiteSettings()` (site_settings + promotions over site.ts); server components use `WhatsAppButton` (server), client components `WhatsAppButtonClient`/`useWhatsAppUrl()`.
- SEO layer: JSON-LD builders in `src/lib/seo/jsonld.ts` rendered via `<JsonLd>` (escapes `<`); Breadcrumbs emit BreadcrumbList; Organization in SiteChrome. Offers only with real prices; no image/shipping/return markup until real data exists. OG images: `src/lib/seo/og.tsx` + `opengraph-image.tsx` files. Sitemaps are route handlers under `src/app/sitemap.xml` and `src/app/sitemaps/*`; feeds under `src/app/feeds/*` (price + real photo required). Run `npm run seo:check` after every build that touches pages.
- Analytics (GA4, Meta Pixel + CAPI hooks, TikTok Pixel) only after consent (PDPA banner); `next/script` `afterInteractive`/`lazyOnload`; must not hurt CWV. Events: `view_item`, `add_to_cart`, `begin_checkout` (= open WhatsApp), `generate_lead`.
- Hosting: Vercel `sin1` (needs Pro — Hobby is non-commercial) or Node VPS.
- Guides: MDX in `content/guides/<slug>.mdx` + metadata/loader in `src/lib/guides/registry.ts` (drives hub, sitemap, Article JSON-LD, related-guide boxes). Outlines in `docs/guide-outlines.md`.
- Category copy (intro, buying guide, FAQs): `content/category-copy/*.json` → `npm run content:category-sql` writes a fill-empty-only SQL script (never regenerate an applied script; bump the number).
- Supabase keys: publishable key in `NEXT_PUBLIC_SUPABASE_ANON_KEY`, secret key in `SUPABASE_SERVICE_ROLE_KEY` (`.env.local`, gitignored). Supabase settings: auto-grant on new tables OFF, auto-RLS ON → every table script grants explicitly and verifies via `information_schema.role_table_grants`.
- PDF import: `npm run catalogue:extract` → `data/import-draft.{json,csv}` → `npm run catalogue:push [-- --csv] --yes` (unpublished, never overwrites).
- SQL scripts are tested locally in PGlite before delivery (see `scripts/sql/README.md`).

## SQL scripts workflow (mandatory)

- All DB changes are `scripts/sql/script_NNN_<desc>.sql` (zero-padded, strictly sequential), run **manually** by the owner in the Supabase SQL Editor.
- One concern per script. Header: number, title, purpose, dependencies, re-run safety, `-- ROLLBACK:` section. Wrapped in `begin; … commit;`, idempotent (`if not exists`, `create or replace`, `drop policy if exists`, `on conflict do nothing`).
- `script_001` creates `public._schema_scripts` (RLS on, no public policies). Every script ends by inserting its own row; from 002 on, every script first guards that the previous number exists (`do $$ … raise exception … $$`).
- **Never edit a script after the owner confirms it was applied** → write a new higher-numbered one.
- Keep `scripts/sql/README.md` (table: number, file, purpose, pending/applied) and `scripts/sql/_full_schema_snapshot.sql` ("do not run" reference).
- Storage buckets + policies are created via SQL too. Seeds are `_seed_` scripts that never touch existing rows.
- After adding scripts, tell the owner which files to run, in what order, and what to verify. Never assume a script was applied until confirmed.
- TS DB types: `npx supabase gen types` if `SUPABASE_ACCESS_TOKEN` exists, else hand-written `src/lib/supabase/types.ts` kept in sync with every script.

## SEO rules (non-negotiable)

- Every indexable page: unique `<title>` ≤60 chars (`{Thing} | Dental Instruments Malaysia | {SITE_NAME}`, shortened to fit), unique meta description 140–160 chars, self-canonical, OG + Twitter 1200×630 (per-product `next/og`).
- `<html lang="en-MY">`. Ready for `/ms/` + hreflang later; no thin auto-translations.
- Sitemaps from data (pages/categories/products/guides, `lastmod` from `updatedAt`, image entries for real photos only). robots disallows `/cart`, `/search`, `/admin`, param duplicates.
- Facet/sort params → `noindex,follow` + canonical to clean URL. Pagination `?page=` self-canonical.
- Breadcrumbs (visual + schema) on category/product/guide pages. One H1 per page.
- 404 with search + top categories. Slug renames → 301 via `redirects` table (applied in Proxy) / `redirects.json`. No chains; consistent trailing slash + host.
- CWV (mobile): LCP < 2.0s, INP < 200ms, CLS < 0.05. Lighthouse ≥95 in all four categories on home, category, product. `next/font`, ≤2 families. No layout shift from promo bar, cookie banner or images.
- JSON-LD: `Organization` site-wide, `WebSite`+`SearchAction`, `Product` (brand Aura9, offers in MYR, availability, `priceValidUntil`, `NewCondition`, shipping to MY, return policy; `AggregateOffer` for variants), `BreadcrumbList`, `ItemList` on categories, `FAQPage` only for visible genuine FAQs, `Article` on guides. `LocalBusiness` only with a real address. **No `aggregateRating`/`review` without real reviews.**
- Feeds: `/feeds/google-merchant.xml`, `/feeds/meta-catalog.csv` from the same data.
- Internal links: category↔product, related, "complete the kit", guides→products, footer → all top categories.
- WCAG 2.2 AA: semantic headings, labelled controls, keyboard-usable cart, visible focus, contrast.

## Content & compliance

- **Never invent facts**: no made-up certifications (CE/ISO 13485/FDA), steel grades, warranties, reviews, ratings, client logos, stock counts, "trusted by N clinics". Use `TODO:` and report it.
- No medical/therapeutic claims — describe the instrument, not treatment outcomes.
- Prices, discounts, stock come **only** from Supabase (admin portal).
- `mdaLicenceNo` in config, rendered in footer only when non-empty.
- Malaysian/British English: colour, sterilise, catalogue, organise.
- Product copy is unique per product (120–300 words); never copy manufacturer/competitor text.

## Design

- Clean, clinical, premium: white / very light grey, steel-grey neutrals, one accent (teal default, navy alternative — switch via `site.theme.accent`). Generous whitespace.
- Mobile-first. Sticky bottom bar on mobile product pages (price + WhatsApp + Add to cart).
- No carousels for critical content, no autoplay video above the fold, no entry popups.

## Conventions

- `src/config/site.ts` brand constants · `src/lib/seo/` metadata + JSON-LD builders · `src/lib/catalog/` server-only queries, Zod, cache tags · `src/lib/supabase/` clients + types · `src/app/(site)/` public routes · `src/app/admin/` admin · `src/components/` UI · `scripts/sql/` DB · `content/guides/` MDX · `tests/e2e/` Playwright.
- Server-only modules import `server-only`. Client components are leaf-level and small.
- Commands: `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm run format`, `npm run test:e2e`, `npm run lhci`.
