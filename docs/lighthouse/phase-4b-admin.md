# Lighthouse — Phase 4b (2026-12-03)

Public templates after the admin portal landed (production build, live catalogue, mobile, simulated throttling, 3 runs; the home page was also measured in 5-run A/B rounds against Phase 4).

| Template | Runs | Median | A11y / BP / SEO | CLS |
| --- | --- | --- | --- | --- |
| Home | 93, 94, 95 | 94 | 100 / 100 / 100 | 0 |
| Category | 96, 95, 95 | 95 | 100 / 100 / 100 | 0 |
| Product | 94, 96, 96 | 96 | 100 / 100 / 100 | 0 |

## Home page investigation

- **A/B against Phase 4:** the scores were bimodal in both builds. A run scored 95 (simulated LCP about 3.0 s) or 93 (about 3.18 s), depending on whether Next's background prefetches of visible links landed before the observed paint. Phase 4 tipped mostly to 95; Phase 4b mostly to 93.
- **Ruled out:**
  - HTML size: Phase 4b is smaller (17.5 KB compressed against 19.1 KB).
  - Streaming: there are no streamed holes; the page is fully static.
  - The promo-bar script position (moved back into `<head>` anyway).
- **Kept:**
  - WhatsApp buttons render on the server again (no client JS). Only search results and the cart use the client version.
  - Category tiles use `prefetch={false}`, so ten fewer background requests during load.

  Result: home runs of 94, 94, 94, 94, 95.
- Real (unthrottled) first paint on home is 0.50–0.65 s. Phase 5's performance pass revisits the home page against the ≥ 95 lab target.
