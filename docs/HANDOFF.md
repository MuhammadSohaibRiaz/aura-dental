# Handoff: where the project stands

For a new Claude Code session (or developer) picking up this project. Written 21 December 2026, updated 3 January 2027.

**This repository is public.** Keep keys, passwords, admin emails and account details out of this file. Notes for the owner's computer are in `CLAUDE.local.md` (gitignored, so it exists only there).

How to use it: rules are in `CLAUDE.md`, the original brief is `docs/brief.md`, and this file is the current state. Statements here were true on the date above, so check anything that can change (catalogue data, CI, live site) before relying on it. Update this file when a phase ends or an owner item is resolved.

## 1. Status

The site is **live at https://aura9.my**. Nothing is half-finished in the code.

### Twenty more products (2 January 2027)

Branch `twenty-new-products`, merged to `main`. The owner ran scripts 024, 025 and 026 and said go live on 3 January 2027. The site now shows 40 products.

- `products.price_unit`: `each` or `set` adds "each" / "per set" after the price. Empty on the 20 older products.
- `products.option_required`: nothing is preselected and the customer must choose first (Siqveland, Root Extraction Forceps, Height Gauge). The admin does not edit these two fields yet; it leaves them unchanged.
- `subcategory_id` can also hold "Sets & Kits" as a second category (Impression Trays Set, Composite Filling Set). Use `isSet()` for "is this a set".
- The old hidden Hard Wire Cutter keeps the address `hard-wire-cutter`; the new one is `orthodontic-hard-wire-cutter`.
- "TC" / "tungsten carbide" is allowed only on Step Plier TC and Mayo Hegar Needle Holder TC.
- Never write a brand, CE mark or certificate for the premium forceps set.
- The owner dropped the Castroviejo Scissors and Needle Holder Set. Do not add it.
- The photo of the Plaster Cutter is cut off at the bottom in the file itself; a full photo is still needed.

### Coupland Root Elevator renamed to Luxator (30 December 2026)

Branch `luxator-rename`, script 023. Same product, new address `/product/luxator` with a permanent redirect. The owner ran 023 on 30 December 2026; the photo file is now `luxators.png`. Do not use the name "Coupland" for this product again.

### No Aura9 mark, and three root elevators (29 December 2026)

Branch `no-mark-and-root-elevators`. Published on the owner's "go live"; the owner ran scripts 021 and 022 on 29 December 2026.

- The owner confirmed that the instruments do **not** carry an Aura9 mark. All public texts that said so are gone; `tests/e2e/options.spec.ts` checks every page in the sitemaps. The brand name and logo stay, also as `brand` in structured data and feeds for the 9 older products.
- Texts of hidden categories and hidden products in the database still say "stamped with the Aura9 mark" (nobody can see them). Rewrite them before showing any of them again.
- "TC" (tungsten carbide) is allowed only on Step Plier TC, never on the iris scissors.
- Cryer and Warwick James photos are `.jpeg` files. `warwick-james-elevators.png` is an older, smaller copy that is not used or committed.

### Eight more products (29 December 2026)

Branch `eight-new-products`, pushed to `main` on the owner's request. The owner ran scripts 018, 019 and 020 on 29 December 2026.

- Options have names: `products.option_names` (e.g. Size, Head). With several names, each variant label has one comma-separated part per name ("16 cm, Curved"). One name keeps the whole label. The admin does not edit names yet; it leaves them unchanged.
- `product_variants.image_path` shows a picture per option (Implant Driver). It must equal the `storage_path` of one of the product's images.
- A product whose price depends on the option has no price of its own (Castroviejo); cards then say "From RM 160.00".
- `brand_mark` is empty on these 8, so "Aura9 mark" and "Made in Sialkot" are not claimed for them. The instruments carry no Aura9 mark (see above).
- Never write "Glux", "GD50-7012" or "AR9Türk" on the site.
- Owner facts now in `site.ts`: contact email, and free delivery in all of Malaysia (including Sabah and Sarawak, no minimum). The return period is still to come.

### Popular products release (27 December 2026)

The public catalogue was cut down to 9 products with real prices and pictures. The owner said go live on 27 December 2026 and ran scripts 015–017 on 28 December 2026.

Release order used (the new code works with the old and the new data; the old code cannot show the new pictures):

1. Merge the branch to `main` and wait for the production deploy.
2. The owner runs 015, 016, 017 in that order in the Supabase SQL Editor.
3. Redeploy production, so every old address is rebuilt as a proper redirect. A cache refresh alone also switches the content, but its 307 responses have no `Location` header (browsers still land on the right page).
4. Test the live site once, then mark the scripts applied.

Things to know:

- The old 24 products and 2 kits are **hidden, not deleted**. Publish one in the admin to bring it back; delete its row in `redirects` too. Only the `coupland` test product is deleted. A copy of the old data is in `backups/`.
- The 9 pictures are in `public/popular-products/`. The owner confirmed they are final: real products, with only colour and background refined. They are used in the Google and Meta feeds. `assets/images-for-later/mouth-mirror.png` is kept for a product that is not listed yet.
- Internal SKUs start with `A9-` and are never shown to visitors (`src/lib/catalog/sku.ts`). They are item ids in the feeds.
- The gold scissor handles are a colour only. Never write "tungsten carbide" or "TC".
- Empty categories, Deals and Kits hide themselves and come back when they have products.
- Database reads use `cache: "no-store"` inside `use cache`, so a deploy never reuses old catalogue data from the build cache.

| Phase                                                       | Status                                                     |
| ----------------------------------------------------------- | ---------------------------------------------------------- |
| 1 Foundation · 2 Supabase & data · 3 Templates              | Done                                                       |
| 4 Cart & WhatsApp checkout · 4b Admin portal                | Done                                                       |
| 5 SEO layer · 6 Content & guides                            | Done (2 guides published; 6 outlined, not required so far) |
| 7 Online payments                                           | **Not started. Do not start without the owner's clear go** |
| 8 Launch                                                    | Code and domain done; owner steps remain (section 4)       |
| After launch: owner handbook PDF, footer credit (`ac33664`) | Done                                                       |

Last checks, 20 December 2026, on `ac33664`:

- CI passed. 78 e2e tests passed locally and on the live site, with the admin edit test left out.
- `seo:check`: 64 pages, 0 errors, 0 warnings.
- `launch:check` on the live site: 0 errors. Its 1 warning (`http://www` takes two hops) is known and harmless.
- Lighthouse was last measured in Phase 8 (mobile, simulated): performance 93–95; accessibility, best practices and SEO 100; CLS 0; LCP about 2.9–3.2 s. The LCP target of under 2.0 s has not been met in lab runs; check real-user data in Search Console.

Catalogue before the popular products release, read on 21 December 2026:

- 25 categories, 25 published products, 2 kits, **0 photos**, no promotions. The Merchant feed is empty because it needs both a price and a real photo.
- 24 products are the seeded ones, all without a price ("Request quote").
- The 25th, `/product/coupland` (price 20, added in the admin on 7 December), looks like a test or a duplicate of `coupland-elevator`. The owner has asked for it to be deleted; script 017 does that.

## 2. Hosting and services

| What        | Detail                                                                                                                                                                                                                                                                     |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub      | `MuhammadSohaibRiaz/aura-dental`, branch `main`. Every push to `main` deploys to production                                                                                                                                                                                |
| Vercel      | The live project is **`aura-dental-3j7j`** (region `sin1`). A second project, `aura-dental`, also builds from this repo but does not serve the domain                                                                                                                      |
| Deploy time | About 2.5 minutes. A pushed branch gets a preview first, so a green "aura-dental-3j7j" status can be the preview and not production. Check the live page itself                                                                                                            |
| Domain      | DNS on Cloudflare. The apex `A` record and `www` `CNAME` must stay **DNS only (grey)**; the proxy breaks Vercel's certificates. `aura9.my` is primary and `www` redirects to it (308)                                                                                      |
| Supabase    | Region `ap-southeast-1`. Scripts **001–017 are applied**; never edit them or regenerate 014. 018–026 are applied; the next free number is 027. The owner runs them by hand                                                                                                 |
| Env vars    | Names are in `.env.example`; values are in Vercel and in `.env.local`. `NEXT_PUBLIC_SITE_URL` is `https://aura9.my` in Vercel and `http://localhost:3000` in CI. GitHub needs only the two `NEXT_PUBLIC_SUPABASE_*` secrets; never add the secret key or admin login there |
| Not in git  | `.env.local` and `data/` (source catalogue and import draft). Copy both by hand to a new computer                                                                                                                                                                          |

## 3. Owner's decisions and preferences

- **No image work.** The owner uploads real photos in the admin. Do not generate or refine images. Products without a photo use the neutral placeholder.
- **Test the live site once after merging**, not the same thing twice.
- **The owner runs the admin login/edit test.** Never type the admin password into a sign-in form.
- The site name stays "Aura9 Malaysia". Legal entity, SSM and MDA fields stay empty, and hidden, until the owner supplies them.
- WhatsApp is **+60 11-1186 0592**. Ignore the phone numbers and website link printed in the PDF catalogue; they are old. Otherwise the catalogue is final.
- "18/8 stainless steel" is approved wording. Variant codes 786-461-15/-18/-20 are approved.
- There was no earlier site on aura9.my, so no legacy redirects are needed.
- Brand files are in `public/brand/`: navy `#13324B`, teal `#0E6B6E`, light teal `#7FD1C9`.
- The footer credit "Website by RapidNexTech" goes in the shared footer only, with no keyword text around it.

## 4. What is left

### Waiting on the owner

Step-by-step instructions are in `docs/handbook/Aura9-Website-Owner-Handbook.pdf` (chapter 18 is the master checklist) and `docs/launch-checklist.md`. None of these had been confirmed as done on the date above:

1. Account and key housekeeping in `docs/launch-checklist.md` §1, including Vercel Pro (Hobby is non-commercial only).
2. Prices and photos in the admin.
3. Search Console, Bing, Google Business Profile, WhatsApp Business profile.
4. GA4, Meta Pixel and TikTok Pixel IDs, added in Vercel followed by a redeploy.
5. Merchant Center and the Meta catalogue, after prices and photos.
6. Delivery times, couriers and return window; hours, social links; legal details; a lawyer's review of Privacy and Terms.
7. Whether to keep the second catalogue number (+60 19-774 7890) and the company line on the PDF cover, and whether luxators are stocked.
8. For guide 4: dental schools and their lists. For guide 8: delivery and payment terms.

### What to do when the owner supplies something

| They give you                                              | Do this                                                                                   |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Email, hours, address, social links, legal, shipping facts | Fill `src/config/site.ts`; the pages, footer and structured data pick them up             |
| Analytics or verification IDs                              | They go in Vercel env vars; then follow the pixel checks in `docs/launch-checklist.md` §8 |
| Go for another guide                                       | Follow `docs/guide-outlines.md` (MDX file + registry entry)                               |
| Go for payments                                            | Phase 7, below                                                                            |

### Phase 7: payments, as explained to the owner

The owner has heard this plan but has **not approved it or chosen a provider**.

- "Pay online" sits next to WhatsApp and appears only when every item in the cart has a price.
- The server re-prices the cart, then sends the customer to the provider's hosted FPX/card page. Card details never touch this site.
- A verified webhook marks the order paid, not the return page.
- It needs new SQL scripts (orders, order items), an Orders screen in the admin, confirmation and dispatch emails, and a purchase event after consent. Use the provider's test mode first.
- Recommendation given: **Billplz** if FPX is the main need; **Stripe** if many buyers pay by card or international sales come later.
- Needed from the owner: a provider account (SSM registration, bank account), shipping rates, a returns policy, an order email address, and an accountant's advice on SST and e-Invoicing.

## 5. Working safely

Before a push (CI runs these too, including the format check):

```powershell
npm run check
```

```powershell
npm run build
```

```powershell
npm run seo:check
```

```powershell
npx playwright test --grep-invert "admin edit"
```

- **Always keep `--grep-invert "admin edit"`**, locally as well as live. That test creates and publishes a real product in the production database, and it runs whenever the admin test login is in `.env.local`. An interrupted run leaves an `e2e-test-instrument-…` product behind.
- To test the live site, set `PLAYWRIGHT_BASE_URL=https://aura9.my` and use the same flag. Then run `npm run launch:check -- https://aura9.my`.
- Local builds read the **production** Supabase project. There is no staging database.
- `seo:check` and `launch:check` rewrite reports in `docs/`. Restore them if the change isn't part of your work.
- MDX plugins must be named as strings (`remarkPlugins: ["remark-gfm"]`) because of Turbopack.
- The handbook PDF is rendered from `docs/handbook/owner-handbook.html` with `node scripts/render-handbook.mjs`.

## 6. Where things are

| Topic                                 | File                                    |
| ------------------------------------- | --------------------------------------- |
| Rules, stack, conventions             | `CLAUDE.md`, `AGENTS.md`                |
| Original brief and phases             | `docs/brief.md`                         |
| Architecture and data schema          | `docs/architecture.md`                  |
| Admin portal guide                    | `docs/admin-guide.md`                   |
| Launch steps and status               | `docs/launch-checklist.md`              |
| SQL scripts and applied status        | `scripts/sql/README.md`                 |
| Guides still to write                 | `docs/guide-outlines.md`                |
| Brand, contact and shipping constants | `src/config/site.ts`                    |
| Shared footer                         | `src/components/layout/site-footer.tsx` |
