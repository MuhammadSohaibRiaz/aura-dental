import "server-only";
import { absoluteUrl, isFilled, siteConfig } from "@/config/site";
import { getCatalog } from "@/lib/catalog/queries";
import { SETS_CATEGORY } from "@/lib/catalog/summary";
import type { Catalog } from "@/lib/catalog/types";
import { GUIDES, guideHref } from "@/lib/guides/registry";

export type SitemapUrl = { loc: string; lastmod?: string; images?: string[] };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function urlset(urls: SitemapUrl[]): Response {
  const body = urls
    .map(
      (u) =>
        `<url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}${(
          u.images ?? []
        )
          .map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`)
          .join("")}</url>`,
    )
    .join("\n");
  return xml(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`,
  );
}

export function xml(body: string): Response {
  return new Response(body, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

const latest = (dates: string[]) =>
  dates.length ? dates.reduce((a, b) => (a > b ? a : b)).slice(0, 10) : undefined;

/** Indexable categories = published with at least one product (empty ones are noindex). */
export function indexableCategories(c: Catalog) {
  const counts = new Map<string, number>();
  for (const p of c.products) {
    counts.set(p.categorySlug, (counts.get(p.categorySlug) ?? 0) + 1);
    if (p.subcategorySlug) counts.set(p.subcategorySlug, (counts.get(p.subcategorySlug) ?? 0) + 1);
  }
  const bySlugId = new Map(c.categories.map((x) => [x.id, x]));
  return (
    c.categories
      // Sets are listed on /kits (already in the pages sitemap).
      .filter((cat) => (counts.get(cat.slug) ?? 0) > 0 && cat.slug !== SETS_CATEGORY)
      .map((cat) => {
        const parent = cat.parentId ? bySlugId.get(cat.parentId) : undefined;
        const path = parent
          ? `/instruments/${parent.slug}/${cat.slug}`
          : `/instruments/${cat.slug}`;
        const productDates = c.products
          .filter((p) => p.categorySlug === cat.slug || p.subcategorySlug === cat.slug)
          .map((p) => p.updatedAt);
        return { path, lastmod: latest([cat.updatedAt, ...productDates]) };
      })
  );
}

export async function sitemapSections() {
  const catalog = await getCatalog();
  const allDates = [
    ...catalog.products.map((p) => p.updatedAt),
    ...catalog.kits.map((k) => k.updatedAt),
  ];
  const hasDeals = catalog.products.some((p) => p.isDeal) || catalog.kits.some((k) => k.isDeal);

  const sets = [
    ...catalog.kits,
    ...catalog.products.filter((p) => p.categorySlug === SETS_CATEGORY),
  ];

  const pages: SitemapUrl[] = [
    { loc: absoluteUrl("/"), lastmod: latest(allDates) },
    { loc: absoluteUrl("/instruments"), lastmod: latest(allDates) },
    ...(sets.length
      ? [{ loc: absoluteUrl("/kits"), lastmod: latest(sets.map((s) => s.updatedAt)) }]
      : []),
    ...(hasDeals ? [{ loc: absoluteUrl("/deals"), lastmod: latest(allDates) }] : []),
    ...(isFilled(siteConfig.catalogueFile) ? [{ loc: absoluteUrl("/catalogue") }] : []),
    ...["/about", "/contact", "/wholesale", "/shipping-returns", "/privacy", "/terms"].map((p) => ({
      loc: absoluteUrl(p),
    })),
  ];

  const categories: SitemapUrl[] = indexableCategories(catalog).map((c) => ({
    loc: absoluteUrl(c.path),
    lastmod: c.lastmod,
  }));

  const products: SitemapUrl[] = catalog.products.map((p) => ({
    loc: absoluteUrl(`/product/${p.slug}`),
    lastmod: p.updatedAt.slice(0, 10),
    // Real photos only: placeholders never go into image sitemaps.
    images: p.images.filter((i) => !i.isPlaceholder).map((i) => absoluteUrl(i.src)),
  }));

  const guides: SitemapUrl[] = GUIDES.length
    ? [
        { loc: absoluteUrl("/guides"), lastmod: latest(GUIDES.map((g) => g.updated)) },
        ...GUIDES.map((g) => ({ loc: absoluteUrl(guideHref(g.slug)), lastmod: g.updated })),
      ]
    : [];

  return { pages, categories, products, guides, lastmod: latest(allDates) };
}
