# Lighthouse — Phase 4 (2026-11-29)

Same-machine A/B against the Phase 3 commit (4245f94), production builds against the live catalogue, mobile, simulated throttling, 4 runs per URL. The machine was slower than during the Phase 3 measurement (simulated FCP about 910 ms instead of about 760 ms), so compare the columns side by side, not with earlier reports.

| Template | Phase 3 median | Phase 4 median | Phase 4 TBT | Phase 4 LCP (sim.) |
| --- | --- | --- | --- | --- |
| Home | 96 | 95 | 61 ms | 3.18 s |
| Category | 96 | 95 | 80 ms | 2.84 s |
| Product | 96 | 95 | 93 ms | 3.02 s |

Accessibility, Best Practices and SEO are 100 on all three, and CLS is 0. The console is clean now that `/cart` exists.

## Regressions found and fixed

- **Zod in the shared bundle (about 32 KB):** the cart store (loaded on every page for the header badge) imported the form defaults from the Zod schema file. The defaults now live in `src/lib/cart/customer-fields.ts`, and Zod loads only on `/cart` and the API.
- **Cart prefetch:** the always-visible header cart link prefetched the cart page's code during load. `/cart` reads localStorage on arrival, so the link now uses `prefetch={false}`.
- **Tried and reverted:** `experimental.inlineCss` improved category and product first paint slightly but made the home page heavier, so it was left off.
