# Original build brief — Dental Instruments Store (Malaysia)

> Kept verbatim as the reference for every phase. `CLAUDE.md` holds the condensed rules.

## 0. Role and how to work

Lead engineer and technical SEO specialist for a new e-commerce catalogue website. Work in phases (section 9). At the end of each phase: run the build, run Lighthouse/type checks, commit with a clear message, and stop and summarise what was done, what's next, and anything needed from the owner. Do not jump ahead.

Before writing code in Phase 1: read the whole prompt; create `CLAUDE.md` with a condensed version of sections 2–8; propose the folder structure and the product data schema, then proceed.

If something conflicts with current best practice for the framework version installed, follow current best practice and say what changed and why.

## 1. Business context

- **What we sell:** Stainless-steel dental, surgical, orthodontic, implantology and laboratory hand instruments (extraction forceps, elevators, scalers, impression trays, needle holders, scissors, pliers, mirrors, probes, sterilisation cassettes, etc.), made in Sialkot, Pakistan. Products are stamped with the Aura9 mark.
- **Who buys:** Dentists, dental clinics, orthodontists, oral surgeons, dental labs, dental students, and clinic purchasing managers in Malaysia first (Klang Valley priority), then wider SEA.
- **How we sell:** Stock is held in Malaysia; our partner in Malaysia dispatches orders. Sales come from Meta ads, TikTok ads, Instagram cold outreach, and in-person clinic visits. Most B2B buyers in Malaysia order on WhatsApp, so WhatsApp is the primary conversion channel at launch.
- **Brand:** final name/domain not confirmed. Working values: `SITE_NAME` "Aura9 Malaysia", `DOMAIN` "aura9.my", `WHATSAPP_NUMBER` (E.164), `PHONE_DISPLAY`, `EMAIL`, `BUSINESS_ADDRESS` (optional), `CURRENCY` MYR. All live in ONE file (`src/config/site.ts`); nothing else hard-codes them. Changing the brand later must be a one-file change plus assets.

## 2. Product decision

A catalogue store with visible prices and WhatsApp checkout at launch; real online payment in a later phase.

- Every product shows a price in MYR (or "Request quote" if the price field is empty), stock status, and bulk/clinic pricing tiers if provided.
- Cart = "Enquiry cart". Users add items + quantities, then "Order on WhatsApp" opens `wa.me/<number>?text=` with a pre-formatted order (product names, SKUs, qty, line totals, subtotal, customer name/clinic/city fields from a short form). Also offer "Send by email" as fallback.
- Single-product quick action: "Order on WhatsApp" button on each product page with that product prefilled.
- Deals: support `compareAtPrice` (strikethrough + % off), a Deals collection page, curated Sets/Kits (e.g. "Basic Extraction Kit", "Impression Tray Set – Perforated, 8 pcs") with a bundle price, and a site-wide dismissible promo bar driven from config. No fake countdown timers, no fake "X people viewing" widgets.
- Phase 7 (later): online checkout with FPX/cards via a Malaysian-supported gateway (Stripe MY, Billplz, or ToyyibPay — evaluate and recommend). Architect the cart so this can be added without a rewrite.
- Downloadable PDF catalogue page (ungated, plus an optional "get it on WhatsApp" button).

## 3. Tech stack

- Next.js (latest stable, App Router) + TypeScript (strict) + Tailwind CSS. Static generation for every product, category, and content page. No client-side-only rendering of indexable content.
- **Backend: Supabase.** Postgres holds catalogue data: `categories`, `products`, `product_variants`, `product_images`, `kits`, `kit_items`, `bulk_price_tiers`, `promotions`, `site_settings` (promo bar text, WhatsApp number override), `enquiries` (cart submissions saved before WhatsApp opens — a lead log). All database changes are numbered SQL scripts run manually in the Supabase SQL Editor. TypeScript types: `npx supabase gen types typescript --project-id <id>` if `SUPABASE_ACCESS_TOKEN` is set, otherwise hand-written in `src/lib/supabase/types.ts`, kept in sync with every script. Zod validation in the admin forms.

### SQL scripts workflow (mandatory)

- Location `scripts/sql/`. Naming `script_001_<short_description>.sql`, zero-padded, strictly sequential (e.g. `script_001_extensions_and_helpers.sql`, `script_002_catalog_tables.sql`, `script_003_rls_policies.sql`, `script_004_storage_bucket_and_policies.sql`, `script_005_seed_categories.sql`).
- One concern per script, small enough to read before running. Header comment: number, title, purpose, dependencies, whether safe to re-run, and a `-- ROLLBACK:` section.
- Wrap each script in `begin; ... commit;`. Idempotent wherever possible (`create table if not exists`, `create or replace function`, `drop policy if exists` before `create policy`, `on conflict do nothing` for seeds).
- Never edit a script after the owner confirms it was applied. Changes go in a new, higher-numbered script.
- `script_001` creates `public._schema_scripts (number int primary key, name text, applied_at timestamptz default now())`, RLS enabled, no public policies. Every script ends by inserting its own row (`... on conflict do nothing`). From script_002, every script first checks that the previous number exists and raises an exception if not (`do $$ ... $$` guard).
- Maintain `scripts/sql/README.md`: table of every script (number, file, purpose, status `pending/applied`), plus instructions: "open Supabase → SQL Editor → paste the file → Run → confirm with `select * from _schema_scripts order by number;`".
- Keep `scripts/sql/_full_schema_snapshot.sql`: regenerated, readable snapshot of the intended schema, "do not run" header.
- Whenever a script is added, the summary says which file(s) to run, in what order, and what to verify. Don't assume a script has been applied until confirmed.
- Storage bucket creation and storage policies are also SQL scripts (`insert into storage.buckets ...` + policies on `storage.objects`).
- Seeds go in their own `_seed_` scripts and must never touch production rows that already exist.
- Row Level Security on every table. anon: `SELECT` only on published catalogue rows; `INSERT` only on `enquiries`. Writes only for authenticated admins listed in `admin_users` (email allowlist). Never expose the service-role key to the browser.
- Storage: public bucket `product-images`, path `products/<product-slug>/<filename>.webp`. Uploads only by admins.
- Auth: Supabase Auth (magic link or email+password) for the admin portal only. No customer accounts at launch.
- Rendering stays static for SEO: public pages are statically generated from Supabase at build time with ISR. When an admin saves/publishes anything, call a protected route handler (`/api/revalidate`, secret in env) that revalidates the affected product, its category, home, deals, sitemap and feeds. Pages must never fetch catalogue data client-side. If Supabase is unreachable at request time, the last generated page keeps serving.
- Blog/guides stay in MDX under `content/guides/`.
- Images: `next/image` with Supabase Storage in `images.remotePatterns`, AVIF/WebP, explicit width/height, alt text from data. Admin upload converts to WebP, max 1600 px, EXIF stripped, filename slugified from product name (`extraction-forceps-fig-18r-1.webp`). Do not rely on Supabase's paid image transformation; let `next/image` handle resizing.
- Placeholder images: product with no images → `public/placeholders/<category-slug>.svg` (clean line-art with category name) → `public/placeholders/default.svg`. Placeholders excluded from Merchant/Meta feeds and image sitemaps; admin flags "needs photo".
- Env: `.env.example` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server only), `REVALIDATE_SECRET`, analytics IDs.
- Search: client-side fuzzy search (Fuse.js or Pagefind) over names, SKUs, figure numbers, synonyms. Search results pages are `noindex`.
- Cart state: Zustand (or context) persisted in localStorage with try/catch.
- Hosting: Vercel (`sin1`). README notes Hobby is non-commercial → Pro, or self-host on a Node VPS (document both). Supabase region `ap-southeast-1`; free-tier projects pause after inactivity → Pro or keep active.
- Analytics & tracking (consent-aware): GA4, Search Console verification, Meta Pixel + Conversions API hooks, TikTok Pixel. Events: `view_item`, `add_to_cart`, `begin_checkout` (= open WhatsApp), `generate_lead`. `next/script` `afterInteractive`/`lazyOnload`; must not hurt CWV. Simple PDPA-friendly cookie consent banner.
- Quality tooling: ESLint, Prettier, `tsc --noEmit`, Playwright smoke tests (home, category, product, cart → WhatsApp URL), Lighthouse CI config, GitHub Actions running lint, typecheck, build, tests on PRs.

## 4. Information architecture

```
/                               Home
/instruments                    All categories hub
/instruments/[category]         Category page
/instruments/[category]/[sub]   Optional subcategory
/product/[slug]                 Product page (flat, stable URLs)
/kits                           Sets & kits
/deals                          Discounted products
/catalogue                      Downloadable PDF catalogue
/guides                         Buying guides hub
/guides/[slug]                  Article
/about                          About / sourcing
/contact                        Contact, WhatsApp, map (if address), hours
/wholesale                      Clinic & bulk orders, schools, distributors
/shipping-returns               Shipping across Malaysia, returns
/privacy  /terms                PDPA privacy notice, terms
/cart                           Enquiry cart (noindex)
/search                         Search (noindex)
/admin/*                        Admin portal (auth, noindex, disallowed in robots)
```

### Admin portal (`/admin`)

Simple, fast, mobile-usable (partners update stock from phones):

- Dashboard: counts (products, published, out of stock, needs photo, missing price), latest enquiries.
- Products: list with search/filter, create/edit/duplicate, publish/unpublish, drag-to-reorder images, multi-image upload with alt text, variants, bulk tiers, compare-at price, SEO fields (meta title/description with live counters and Google snippet preview), slug editing that writes a 301 redirect from the old slug.
- Quick-edit table for price + stock across many products.
- Categories, kits (products + quantities + bundle price), promotions/promo bar, site settings.
- Enquiries log (read-only + CSV export).
- Every save triggers on-demand revalidation.
- Redirects live in a `redirects` table and are applied in middleware (Next 16: Proxy).

Starting categories (adjust once the PDF catalogue is parsed): Extraction Forceps, Elevators & Luxators, Periosteal Elevators, Scalers & Curettes, Restorative & Filling Instruments, Composite Instruments, Amalgam Instruments, Endodontic Instruments, Orthodontic Pliers & Instruments, Implant & Surgical Instruments, Bone Grafting Instruments, Needle Holders, Surgical Scissors, Tissue & Dressing Forceps, Retractors & Mouth Props, Mirrors, Probes & Explorers, Impression Trays, Matrix Systems & Bands, Dental Syringes, Sterilisation Cassettes & Holloware, Lab Instruments (wax & plaster).

### Product data schema (minimum)

`id, slug, sku, name, shortName, figureNumber/pattern, category, subcategory, brandMark ("Aura9"), price, compareAtPrice?, bulkTiers?[{minQty, price}], currency, stock ("in_stock" | "low" | "preorder" | "out"), material (only if confirmed), finish, size/length, variants?[{label, sku, price}], images[{src, alt}], shortDescription, description (unique, 120–300 words), uses[], features[], careInstructions, faqs?[], relatedSlugs[], kitContents? (for kits), synonyms[], metaTitle?, metaDescription?, isFeatured, isDeal, updatedAt`.

## 5. SEO requirements (non-negotiable)

### 5.1 Technical

- Every indexable page: unique `<title>` (≤ 60 chars, `{Product/Category} | Dental Instruments Malaysia | {SITE_NAME}` adjusted to fit), unique meta description (140–160 chars, benefit + "Malaysia" where natural), self-referencing canonical, OG + Twitter cards with 1200×630 image (per-product OG via `next/og`).
- `html lang="en-MY"`. Ready for Bahasa Malaysia later (`/ms/...` + hreflang en-MY / ms-MY / x-default), no thin auto-translated pages.
- `sitemap.xml` from data (split: pages, categories, products, guides; `lastmod` from `updatedAt`), `robots.txt` (disallow `/cart`, `/search`, query-param duplicates), image sitemap entries for product images.
- Faceted filters use query params and are not indexable (canonical to clean category URL, `noindex,follow` with params). Pagination uses clean `?page=` with self-canonicals, or load-more with crawlable links.
- Breadcrumbs on all category/product/guide pages (visual + schema).
- Clean 404 with search + top categories; 301 redirects map for renamed slugs (`redirects.json`).
- Trailing-slash and www/non-www consistency; HTTPS; no redirect chains.
- CWV (mobile): LCP < 2.0 s, INP < 200 ms, CLS < 0.05. Lighthouse ≥ 95 Performance, Accessibility, Best Practices, SEO on home, category, product. Fonts via `next/font`, max 2 families. No layout shift from promo bar, cookie banner, images.
- Internal linking: category ↔ product, related products, "complete the kit", guides → categories/products, footer → all top-level categories.
- WCAG 2.2 AA.

### 5.2 Structured data (JSON-LD, validated)

- `Organization` site-wide (name, logo, url, contactPoint with WhatsApp/phone, sameAs).
- `LocalBusiness`/`Store` only with a real address.
- `WebSite` with `SearchAction`.
- `Product` on every product page: name, image[], description, sku, mpn/figure number, brand `{ "@type": "Brand", "name": "Aura9" }`, `offers` (`price`, `priceCurrency: MYR`, `availability`, `url`, `priceValidUntil`, `itemCondition: NewCondition`, `shippingDetails` to MY, `hasMerchantReturnPolicy`). `AggregateOffer` for variants. No `aggregateRating`/`review` unless real.
- `BreadcrumbList`; `ItemList` on categories; `FAQPage` only for genuine visible FAQs; `Article` on guides.
- `scripts/validate-schema.ts` builds the site and checks JSON-LD parses on every page.

### 5.3 Google Merchant Center / free listings

- `/feeds/google-merchant.xml` (RSS 2.0, `g:` namespace: id, title, description, link, image_link, price MYR, availability, brand, condition, google_product_category, shipping). Also `/feeds/meta-catalog.csv` for Meta/Instagram/TikTok.

### 5.4 On-page content strategy

- Keyword targets: "dental instruments Malaysia", "dental supplies Malaysia", "extraction forceps Malaysia", "dental forceps", "impression tray Malaysia", "periosteal elevator", "orthodontic pliers Malaysia", "dental instruments supplier Kuala Lumpur", "surgical dental instruments", plus pattern searches ("Fig 18R forceps", "Coupland elevator", "Columbia 13/14 curette", "Mathieu needle holder").
- Category pages: H1 + 150–250-word intro above the grid, product grid, short buying guide + 3–6 genuine FAQs below.
- Product pages: unique copy, specs table, uses, care & sterilisation (only if true), "Often bought with", WhatsApp CTA above the fold on mobile.
- Guides (Phase 6), first 8: choosing extraction forceps; perforated vs solid impression trays; basic kit for new clinics in Malaysia; dental student instrument list (Malaysian schools); sterilising & maintaining stainless-steel instruments; elevators vs luxators; orthodontic pliers guide; buying in bulk for a clinic. 1,000–1,800 words each, original, internal links, author/reviewer box (placeholder until a real dentist reviewer).
- E-E-A-T: About page (Sialkot manufacturing, quality checks), real team/partner photos when supplied, clear contact details, shipping & returns, business registration number in footer once available.

## 6. Content & compliance rules

- Never invent facts. No made-up certifications, steel grades, warranties, reviews, ratings, client logos, stock counts, or "trusted by 500 clinics". Unknown → `TODO:` placeholder, listed in the phase summary.
- No medical or therapeutic claims.
- Prices, discounts, stock only from Supabase.
- `MDA_LICENCE_NO` in site config (empty), rendered in footer only when filled.
- Clear, simple Malaysian/British English.
- PDPA-compliant privacy notice (template with TODOs for legal entity).

## 7. Design direction

- Clean, clinical, premium. White and very light grey backgrounds, one confident accent (deep teal or navy — propose 2), steel-grey neutrals, generous whitespace, crisp product photography on white.
- Mobile-first. Sticky bottom bar on mobile product pages: price + "Order on WhatsApp" + "Add to cart".
- Home: hero ("Professional dental instruments, delivered across Malaysia"), category tiles, featured kits, deals strip, "Why buy from us" (verifiable only), WhatsApp CTA, catalogue download, latest guides.
- Product cards: image, name, figure/pattern, price (+ strikethrough), stock badge, quick add.
- No carousels for critical content, no autoplay video above the fold, no popups on entry.
- Placeholder product images until real photos: product on pure white, 1600 px min, same angle per category (TODO for owner).

## 8. Repo conventions

- `src/config/site.ts`; `src/lib/seo/`; `src/lib/catalog/`; `src/lib/supabase/`; `src/app/admin/`; `scripts/sql/`; `content/guides/`; `scripts/` (schema validation, PDF import).
- Conventional commits, small reviewable commits.
- README: setup, add/edit product, change brand/number, deploy, submit sitemap/feeds.

## 9. Phases

1. **Foundation** — Next.js + TS + Tailwind, tooling, CI, `site.ts`, layout (header with search + cart + WhatsApp, footer), design tokens, `CLAUDE.md`, README skeleton. Deliver running skeleton + Lighthouse baseline.
2. **Supabase & catalogue data** — SQL scripts (schema, RLS, storage, admin allowlist, seeds; stop and wait for confirmation they ran), types, server data layer with cache tags, category placeholder SVGs, seed data (6 categories × 4 products + 2 kits, no real images, prices TODO). `scripts/import-catalogue.ts`: `data/catalogue.pdf` (gitignored) → `data/import-draft.json`, plus a command to push the reviewed draft as unpublished products, never overwriting curated rows. List Supabase dashboard steps and scripts to run.
3. **Templates** — Home, hub, category (filters, sort, pagination), product (gallery, variants, specs, related), kits, deals, catalogue, about, contact, wholesale, shipping-returns, privacy, terms, 404.
4. **Cart & WhatsApp checkout** — enquiry cart, customer form, WhatsApp message, email fallback, tracking events, Playwright test of the `wa.me` URL.
   4b. **Admin portal** — Supabase Auth, allowlist, all admin screens, image pipeline, quick-edit, slug→301, revalidation, Playwright login guard + edit → page updates.
5. **SEO layer** — metadata, canonicals, OG images, JSON-LD, sitemaps, robots, noindex rules, redirects, feeds, schema validation. Report per template + Lighthouse.
6. **Content & guides** — MDX system, 8 outlines + 2 full drafts, category intros/FAQs, internal-link pass.
7. **Payments** (only on go) — Malaysian gateway with FPX + cards, confirmation emails, dispatch notifications.
8. **Launch checklist** — DNS, Search Console + Bing, sitemaps, Merchant Center, GBP guidance, pixel verification, 301s, final Lighthouse/CWV, a11y audit, broken links.

## 10. What to ask the owner for (collect in phase summaries, don't block)

Final brand name & domain, WhatsApp number, email, address (or "no public address"), logo files, product prices & stock, real product photos, PDF catalogue file, social profile URLs, shipping rates & delivery times, returns policy, legal entity name/registration no., MDA licence no. (if any), payment gateway choice.
