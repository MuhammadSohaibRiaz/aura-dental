import { sitemapSections, urlset } from "@/lib/seo/sitemap";

export async function GET() {
  return urlset((await sitemapSections()).categories);
}
