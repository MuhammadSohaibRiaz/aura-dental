# Architecture proposal (Phase 1)

## Folder structure

```
.
├── CLAUDE.md                     condensed rules for every session
├── AGENTS.md                     Next.js agent notes (auto-managed by `next dev`)
├── docs/                         brief, architecture, lighthouse reports
├── content/guides/               MDX buying guides (Phase 6)
├── data/                         catalogue.pdf + import drafts (gitignored, Phase 2)
├── public/
│   ├── placeholders/             <category-slug>.svg + default.svg
│   └── brand/                    logo files (swap on rebrand)
├── scripts/
│   ├── sql/                      script_NNN_*.sql, README.md, _full_schema_snapshot.sql
│   ├── import-catalogue.ts       PDF → data/import-draft.json (Phase 2)
│   └── validate-schema.ts        JSON-LD check across built pages (Phase 5)
├── src/
│   ├── proxy.ts                  slug 301s + admin guard (Next 16 name for middleware)
│   ├── config/site.ts            ALL brand / contact / currency / promo constants
│   ├── app/
│   │   ├── layout.tsx            <html lang="en-MY">, fonts, global metadata
│   │   ├── globals.css           Tailwind v4 + design tokens
│   │   ├── (site)/               public storefront (header, promo bar, footer)
│   │   │   ├── page.tsx                      /
│   │   │   ├── instruments/[category]/[sub]  hub / category / subcategory
│   │   │   ├── product/[slug]/
│   │   │   ├── kits/ deals/ catalogue/ guides/[slug]/
│   │   │   ├── about/ contact/ wholesale/ shipping-returns/ privacy/ terms/
│   │   │   ├── cart/ search/                 noindex
│   │   │   └── not-found.tsx
│   │   ├── admin/                portal (own layout, noindex, auth-guarded)
│   │   ├── api/revalidate/       secret-protected revalidateTag endpoint
│   │   ├── feeds/                google-merchant.xml, meta-catalog.csv
│   │   ├── sitemap.ts, robots.ts
│   ├── components/
│   │   ├── layout/               header, footer, promo bar, mobile nav
│   │   ├── ui/                   buttons, badges, icons, price
│   │   ├── product/ cart/ admin/
│   └── lib/
│       ├── catalog/              server-only queries ('use cache' + cacheTag), Zod, mappers, tags
│       ├── seo/                  metadata builders, JSON-LD builders, canonical helper
│       ├── supabase/             server client, browser client (admin only), types.ts
│       ├── cart/                 Zustand store, WhatsApp/email message builders
│       ├── analytics/            consent + event helpers (GA4, Meta, TikTok)
│       └── utils/                money, slug, cn
└── tests/e2e/                    Playwright smoke tests
```

## Data flow

```
Admin (/admin) ──writes──▶ Supabase Postgres/Storage (RLS)
       │                          │
       └─▶ /api/revalidate ──▶ revalidateTag(...)        build / revalidate
                                  ▼                              │
                    src/lib/catalog/*  ('use cache', cacheTag, cacheLife('max'))
                                  ▼
                 Prerendered public pages ── served from cache even if Supabase is down
```

**Change from the brief (current best practice):** Next.js 16 ships _Cache Components_. Instead of route-level `revalidate`/ISR config, the whole published catalogue is one `'use cache'` snapshot (`getCatalog()`, tag `catalog`, `cacheLife('max')`) with plain selector functions on top. Per-product tags were dropped on purpose: one snapshot keeps related products, kits, navigation, sitemaps and feeds consistent after every edit, and a ~1,300-product catalogue is a few small queries. `/api/revalidate` calls `revalidateTag('catalog', 'max')`. The outcome is identical to ISR: static HTML at build, refreshed on demand, last good version keeps serving on error. Also, **middleware is now `proxy.ts`** in Next 16; slug redirects will live there.

## Product data schema

Domain types (what pages use) live in `src/lib/catalog/types.ts`; the Postgres tables mirror them in snake_case (Phase 2). Money is stored as `numeric(10,2)` in Postgres and handled as **integer sen** in TypeScript so cart totals never hit floating-point errors.

| Field                                 | Type                                         | Notes                                                               |
| ------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------- |
| `id`                                  | uuid                                         |                                                                     |
| `slug`                                | string                                       | unique, stable; renames write a 301 into `redirects`                |
| `sku`                                 | string                                       | unique                                                              |
| `name`, `shortName`                   | string                                       | `shortName` for cards / WhatsApp lines                              |
| `pattern`                             | string?                                      | "Fig. 18R", "Coupland #2", "Columbia 13/14" (= figure number / MPN) |
| `categorySlug`, `subcategorySlug?`    | string                                       | FK to `categories` (self-referencing `parent_id` for subcategories) |
| `brandMark`                           | string                                       | default "Aura9"                                                     |
| `priceSen`                            | int \| null                                  | null → "Request quote"                                              |
| `compareAtPriceSen`                   | int \| null                                  | strikethrough + % off when > price                                  |
| `bulkTiers`                           | `{minQty, priceSen}[]`                       | table `bulk_price_tiers`                                            |
| `currency`                            | "MYR"                                        | from config                                                         |
| `stock`                               | `"in_stock" \| "low" \| "preorder" \| "out"` | Postgres enum                                                       |
| `material`, `finish`, `size`          | string?                                      | material only when confirmed by owner                               |
| `variants`                            | `{id, label, sku, priceSen, stock}[]`        | table `product_variants` → `AggregateOffer`                         |
| `images`                              | `{src, alt, width, height}[]`                | table `product_images` (sort order); empty → placeholder            |
| `shortDescription`, `description`     | string                                       | description unique, 120–300 words                                   |
| `uses`, `features`, `synonyms`        | string[]                                     | `text[]` columns                                                    |
| `careInstructions`                    | string?                                      |                                                                     |
| `faqs`                                | `{question, answer}[]`                       | `jsonb`                                                             |
| `relatedSlugs`                        | string[]                                     |                                                                     |
| `metaTitle?`, `metaDescription?`      | string                                       | fallbacks generated by `src/lib/seo`                                |
| `isFeatured`, `isDeal`, `isPublished` | boolean                                      | `isDeal` also derived from compare-at price                         |
| `updatedAt`                           | ISO string                                   | sitemap `lastmod`                                                   |

Kits are a separate table (`kits` + `kit_items {kitId, productId, qty}`) with their own slug, bundle price, images and copy, so a kit is rendered and carted like a product (`kind: "kit"`). The cart stores `{ kind, id, sku, variantId?, qty }` only — prices are re-read from server data when the cart renders, which is what lets Phase 7 swap WhatsApp checkout for a payment gateway without changing the cart.
