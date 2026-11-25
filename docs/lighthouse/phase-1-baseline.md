# Lighthouse baseline — Phase 1 (2026-11-25)

Production build (`next build && next start`), Lighthouse CI 0.15, mobile form factor, simulated throttling, 3 runs on `/`.

| Run | Performance | Accessibility | Best Practices | SEO | LCP (sim.) | FCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 98 | 100 | 96 | 100 | 2.39 s | 0.77 s | 32 ms | 0 |
| 2 | 98 | 100 | 96 | 100 | 2.38 s | 0.76 s | 70 ms | 0 |
| 3 | 98 | 100 | 96 | 100 | 2.38 s | 0.76 s | 70 ms | 0 |

## Notes

- **Best Practices 96**: only deduction is console 404s from `<Link>` prefetches to routes that don't exist yet (`/instruments`, `/kits`, `/cart`, category pages…). These disappear when Phase 3 creates the templates.
- **LCP 2.38 s (target < 2.0 s)**: observed LCP in the unthrottled trace is 0.40 s (= first paint; the LCP element is the hero H1 text). The simulated value is higher because Lantern counts the ~140 KB Next/React runtime that loads before that paint. Revisit in Phase 5 with real templates; field data (CrUX / Vercel Speed Insights) is the real target.
- Fixed during the baseline: WhatsApp green darkened to `#0e7a40` (5.4:1 on white) after a contrast failure; inherited root canonical removed so 404s and future pages don't canonicalise to `/`.
- Reproduce: `npm run build && npm run lhci` (reports in `.lighthouseci/`).
