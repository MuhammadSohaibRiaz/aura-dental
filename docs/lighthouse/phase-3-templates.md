# Lighthouse — Phase 3 templates (2026-11-27)

Production build against the live Supabase catalogue, Lighthouse CI 0.15, mobile, simulated throttling, 2 runs per URL.

| Template | URL | Performance | Accessibility | Best Practices | SEO | LCP (sim.) | LCP (observed) | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | `/` | 96 | 100 | 96 | 100 | 2.83 s | 0.41 s | 0 |
| Category | `/instruments/extraction-forceps` | 96 | 100 | 96 | 100 | 2.76 s | 0.35 s | 0 |
| Product | `/product/coupland-elevator` | 97 | 100 | 96 | 100 | 2.68 s | 0.37 s | 0 |

- All four categories are ≥ 95 on every template, and there is no layout shift.
- **Best Practices 96**: the only console error is the prefetch of `/cart`, which is built in Phase 4.
- **Simulated LCP (2.7–2.8 s, target 2.0 s)**: the LCP elements are the hero H1, the category intro and the product image. Observed LCP equals first paint (0.35–0.41 s). The simulation adds about 170 KB of framework JavaScript loaded before that paint. Phase 5 reviews the JavaScript (legacy polyfills, unused code) and field data after launch.
