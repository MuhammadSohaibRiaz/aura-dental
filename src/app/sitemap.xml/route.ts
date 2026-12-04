import { absoluteUrl } from "@/config/site";
import { sitemapSections, xml } from "@/lib/seo/sitemap";

/** Sitemap index → pages, categories, products and guides. */
export async function GET() {
  const { lastmod, guides } = await sitemapSections();
  const names = ["pages", "categories", "products", ...(guides.length ? ["guides"] : [])];
  const maps = names.map(
    (n) =>
      `<sitemap><loc>${absoluteUrl(`/sitemaps/${n}.xml`)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</sitemap>`,
  );
  return xml(
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${maps.join("\n")}\n</sitemapindex>\n`,
  );
}
