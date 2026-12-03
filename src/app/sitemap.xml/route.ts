import { absoluteUrl } from "@/config/site";
import { sitemapSections, xml } from "@/lib/seo/sitemap";

/** Sitemap index → pages, categories, products (guides join in Phase 6). */
export async function GET() {
  const { lastmod } = await sitemapSections();
  const maps = ["pages", "categories", "products"].map(
    (n) =>
      `<sitemap><loc>${absoluteUrl(`/sitemaps/${n}.xml`)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</sitemap>`,
  );
  return xml(
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${maps.join("\n")}\n</sitemapindex>\n`,
  );
}
