# Launch checklist (Phase 8)

Work through the steps in order. ☐ = owner action, ✅ = done and verified in the repo or on the live site.

Two commands check the site at any time:

```powershell
npm run launch:check -- https://aura9.my
```

```powershell
npx playwright test tests/e2e/a11y.spec.ts
```

- `launch:check` crawls the sitemaps and every internal link. It reports broken links, redirect chains, noindex/canonical problems, feeds, the 404 page and host redirects. Results go to `docs/launch-report.md`.
- The a11y test runs an axe (WCAG 2.2 AA) scan of every public page on mobile and desktop.

---

## 0. Status at the end of Phase 8 (4 December 2026)

| Check                                                                        | Result                                                                                                                                    |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Broken links / redirect chains (live, 43 sitemap URLs, 65 internal links)    | ✅ none                                                                                                                                   |
| Sitemap URLs: 200, indexable, self-canonical                                 | ✅ all                                                                                                                                    |
| Structured data + titles/descriptions (`npm run seo:check`, 63 pages)        | ✅ 0 errors, 0 warnings                                                                                                                   |
| Accessibility: axe WCAG 2.2 AA on every public page, mobile + desktop        | ✅ 0 violations                                                                                                                           |
| Lighthouse (mobile, simulated throttling): home / category / product / guide | ✅ Perf 93–95, A11y 100, Best practices 100, SEO 100, CLS 0                                                                               |
| e2e tests (local + live on aura9.my)                                         | ✅ 78 pass                                                                                                                                |
| Products with a price                                                        | ☐ 0 of 24 (all show "Request quote")                                                                                                      |
| Products with a real photo                                                   | ☐ 0 of 24 (placeholders)                                                                                                                  |
| Custom domain `aura9.my`                                                     | ✅ live on Vercel via Cloudflare DNS (DNS only), HTTPS, www and http redirect to https://aura9.my, vercel.app noindexed (6 December 2026) |

Lab Lighthouse runs report LCP around 2.9–3.0 s on simulated slow 4G. The brief's target (LCP < 2.0 s) is measured on real users: check it in Search Console → Core Web Vitals about 28 days after launch (step 9).

---

## 1. Before switching the domain

1. ☐ **Vercel plan.** Upgrade the project to **Pro**. The Hobby plan is for non-commercial use only.
2. ✅ **Old website on aura9.my:** none (owner confirmed 4 December 2026), so no legacy 301s are needed. The server the domain points at today is replaced when DNS moves to Vercel.
3. ☐ **Email on the domain.** If you use (or plan to use) an email address at aura9.my, note your current MX/TXT records before you touch DNS, so nothing gets deleted.
4. ☐ **Rotate secrets** that were shared in chat. Then update `.env.local` and Vercel → Settings → Environment Variables.
   - Supabase → Project Settings → API Keys: create a new **secret** key and revoke the old one.
   - Supabase → Authentication → Users: change the admin password.
5. ☐ **Legal pages.** Have `/privacy` and `/terms` reviewed by a lawyer. Add a Bahasa Malaysia privacy notice if your lawyer advises it (PDPA).

## 2. Connect the domain (Vercel + DNS)

1. ✅ Vercel → project **aura-dental-3j7j** → Settings → Domains → add `aura9.my` and `www.aura9.my`.
   - Set `aura9.my` as the primary domain.
   - Set `www.aura9.my` to redirect (308) to `aura9.my`. The app also redirects www → apex in one hop.
2. ✅ At your domain registrar's DNS settings, create **exactly the records Vercel shows** on the Domains page. Usually that is:
   - an `A` record for the apex (`@`);
   - a `CNAME` for `www` pointing to Vercel.

   Delete the old `A` record that points to 37.187.248.123. Keep any MX/TXT email records.

3. ✅ Wait until Vercel shows both domains as **Valid Configuration**. It issues HTTPS certificates automatically. Done 6 December 2026: DNS is on Cloudflare (nameservers `donna`/`felipe`), with both records on **DNS only**. Keep them grey: Cloudflare's proxy breaks Vercel's certificate checks.
4. ✅ Vercel → Settings → Environment Variables (Production): set `NEXT_PUBLIC_SITE_URL` = `https://aura9.my`, then **redeploy**. This one value switches:
   - canonicals, sitemaps, feeds and `robots.txt` to aura9.my;
   - `X-Robots-Tag: noindex` on the old vercel.app address and on preview deployments, so they don't compete with the real domain.
5. ✅ Supabase → Authentication → URL Configuration:
   - Set **Site URL** to `https://aura9.my`.
   - Add `https://aura9.my/**` to **Redirect URLs**. Password reset emails then link to the right site.
6. ✅ CI keeps `NEXT_PUBLIC_SITE_URL=http://localhost:3000` (set in the workflow). It builds locally and must not change.
7. ✅ Ask me to run `npm run launch:check -- https://aura9.my`. On the custom domain it also checks that:
   - `http://aura9.my` → `https://aura9.my` in one hop;
   - `www.aura9.my` → `https://aura9.my` in one hop;
   - the canonical host is **not** noindexed.

## 3. Google Search Console

1. ☐ [search.google.com/search-console](https://search.google.com/search-console) → Add property → **Domain** → `aura9.my`. Verify with the DNS **TXT** record Google gives you. This covers http/https and www.
   - Prefer a URL-prefix property instead? Copy the HTML-tag code into Vercel as `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and redeploy. The site already renders the tag.
2. ☐ Sitemaps → submit `https://aura9.my/sitemap.xml`. It is an index of the pages, categories, products and guides sitemaps.
3. ☐ URL Inspection → test the home page, one category, one product and one guide → **Request indexing**.
4. ☐ Settings → Users: add anyone else who manages the site.

## 4. Bing Webmaster Tools

1. ☐ [bing.com/webmasters](https://www.bing.com/webmasters) → **Import from Google Search Console**. This is the quickest route, and it imports sitemaps too.
   - Alternative: add the site manually and copy the `msvalidate.01` code into Vercel as `NEXT_PUBLIC_BING_SITE_VERIFICATION`, then redeploy.
2. ☐ Confirm `https://aura9.my/sitemap.xml` appears under Sitemaps.

## 5. Google Merchant Center (free listings)

**Blocked until products have real prices and real photos.** The feed deliberately leaves out anything without both, so it is empty today.

1. ☐ In the admin, add prices and upload real photos. Start with your best sellers.
2. ☐ Give me the facts so I can complete `site.ts` → `shipping`. Merchant Center requires shipping and returns details.
   - delivery times for West and East Malaysia;
   - shipping fee or free-shipping threshold;
   - couriers;
   - return window.
3. ☐ [merchants.google.com](https://merchants.google.com) → create the account. Use the business name **Aura9 Malaysia** and country **Malaysia**.
   - Claim `aura9.my`: it is verified automatically if Search Console uses the same Google account.
4. ☐ Products → Add products → **Scheduled fetch** from `https://aura9.my/feeds/google-merchant.xml`, daily.
5. ☐ Set up **shipping** and **return policy** in Merchant Center, matching your Shipping & Returns page.
6. ☐ Confirm the product category in the Diagnostics tab. The feed uses "Business & Industrial > Medical > Medical Instruments".
7. ☐ Note: medical-device products can be restricted in Google Ads in some countries. Free listings are the first step; check Merchant Center's Diagnostics for policy flags.

## 6. Meta (Facebook/Instagram) and TikTok

1. ☐ Meta Business Settings → Brand safety → **Domains** → add `aura9.my`. Copy the meta-tag code into Vercel as `NEXT_PUBLIC_META_DOMAIN_VERIFICATION`, redeploy, then click Verify.
2. ☐ Events Manager → create a Pixel. Put its ID in `NEXT_PUBLIC_META_PIXEL_ID`.
   - Optional: create a Conversions API token and put it in `META_CAPI_ACCESS_TOKEN` (server-only, never `NEXT_PUBLIC_`).
3. ☐ Commerce Manager → Catalogue → Data sources → **Scheduled feed** from `https://aura9.my/feeds/meta-catalog.csv`. Like Merchant Center, it needs prices and photos first.
4. ☐ TikTok Ads Manager → Events → Web events → create a Pixel. Put its ID in `NEXT_PUBLIC_TIKTOK_PIXEL_ID`.

## 7. Google Analytics 4

1. ☐ [analytics.google.com](https://analytics.google.com) → create a property (time zone Malaysia, currency MYR) → Web data stream for `https://aura9.my`. Put the Measurement ID (`G-…`) in `NEXT_PUBLIC_GA4_ID` and redeploy.
2. ☐ Admin → Events: mark `begin_checkout` (= WhatsApp opened) and `generate_lead` (= enquiry sent) as **key events**.
3. ☐ Link GA4 to Search Console and, later, Merchant Center.

## 8. Pixel verification (after IDs are set and redeployed)

Tags load **only after a visitor accepts cookies** (PDPA banner). To test:

1. ☐ Open the site in a private window → **Accept** on the cookie banner.
2. ☐ **GA4:** Admin → DebugView, or Reports → Realtime. Browse a product, add it to the cart, open WhatsApp from the cart. Expect `page_view`, `view_item`, `add_to_cart` and `begin_checkout`. Send an enquiry to see `generate_lead`.
3. ☐ **Meta:** install the Meta Pixel Helper browser extension. Expect `PageView`, `ViewContent`, `AddToCart` and `InitiateCheckout`; `Lead` on enquiry. Events Manager → Test events shows the same live.
4. ☐ **TikTok:** install TikTok Pixel Helper. Expect `PageView`, `ViewContent`, `AddToCart` and `InitiateCheckout`; `SubmitForm` on enquiry.
5. ☐ Decline in another private window: no requests should go to googletagmanager.com, facebook.net or tiktok.com.

Tell me when the IDs are in and I will run these checks with you.

## 9. Google Business Profile (GBP)

The site shows no public address (none is configured), so set GBP up as a **service-area business**:

1. ☐ [business.google.com](https://business.google.com) → add **Aura9 Malaysia**.
   - Category: the closest match, for example "Dental supply store" or "Medical supply store".
   - Choose **"I deliver goods and services to my customers"**.
   - **Hide the address.**
   - Service areas: Kuala Lumpur, Selangor (Klang Valley) and any states you deliver to.
2. ☐ Phone: `+60 11-1186 0592` (same as the site). Website: `https://aura9.my`.
3. ☐ Google will ask for verification (video, postcard or phone). Follow its steps.
4. ☐ Add real photos (products, packaging) and the same opening hours you give me for the site.
5. ☐ **Reviews:** ask real customers to review on GBP. Never post or buy reviews. The site will only show ratings once real reviews exist.
6. ☐ If you later publish a street address on the site, tell me: I will add it to `site.ts`, and `LocalBusiness`/`Store` structured data switches on automatically.

## 10. After launch (first 4 weeks)

1. ☐ Week 1: Search Console → Pages: indexed pages rise. Investigate "Crawled – currently not indexed" on product pages.
2. ☐ Week 1: send a real test enquiry from a phone. Check that it appears in Admin → Enquiries and the WhatsApp message is correct.
3. ☐ Week 2–4: Search Console → **Core Web Vitals** (mobile). Targets: LCP < 2.0 s, INP < 200 ms, CLS < 0.05. Send me anything flagged "Needs improvement".
4. ☐ Monthly:
   - `npm run launch:check -- https://aura9.my` for broken links;
   - Search Console → Enhancements for structured-data warnings.
5. ☐ Keep adding prices, photos and products in the admin. Each save updates the live pages, sitemaps and feeds within seconds.

---

## Still needed from the owner

| Item                                                                               | Unlocks                                                   |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Product prices + real photos (admin)                                               | Offers in search results, Merchant Center, Meta catalogue |
| Shipping: delivery times, fee/free threshold, couriers; return window              | Shipping & Returns page, Merchant Center, structured data |
| Contact email, business hours                                                      | Contact page, footer, Organization data, GBP              |
| GA4 ID, Meta Pixel ID (+ CAPI token), TikTok Pixel ID                              | Analytics and ad tracking (after consent)                 |
| Search Console / Bing / Meta verification codes (if not using DNS)                 | Ownership verification                                    |
| Social profile URLs (Instagram, Facebook, TikTok)                                  | Footer links, Organization `sameAs`                       |
| Legal entity name / registration no. / MDA licence (if any)                        | Footer and legal pages (shown only when filled)           |
| Lawyer review of Privacy and Terms                                                 | Legal readiness                                           |
| Second catalogue number (+60 19-774 7890): keep or drop? Company line on PDF cover | Catalogue PDF                                             |
