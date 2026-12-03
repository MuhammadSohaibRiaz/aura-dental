# Lighthouse — Phase 5 (2026-12-04)

Production build against the live catalogue, mobile, simulated throttling, 3 runs.

| Template | Performance runs | Accessibility / Best Practices / SEO | CLS |
| --- | --- | --- | --- |
| Home | 94, 94, 95 | 100 / 100 / 100 | 0 |
| Category | 96, 96, 96 | 100 / 100 / 100 | 0 |
| Product | 93, 96, 94 | 100 / 100 / 100 | 0 |

## Performance pass

- **`font-display: optional` (tried, reverted):** home runs 86–95, against 93–95 with `swap`.
- **Kept from Phase 4b:** server-rendered WhatsApp links and no prefetch on category tiles.
- **Home sits at 94–95.** The remaining gap is the simulation charging framework JavaScript (about 170 KB) to the LCP. The real first paint is 0.5–0.6 s. Next step after launch: field data (Search Console Core Web Vitals / Vercel Speed Insights) rather than lab tuning.
