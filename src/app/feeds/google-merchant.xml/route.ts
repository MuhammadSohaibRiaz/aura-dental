import { absoluteUrl, siteConfig } from "@/config/site";
import { feedItems, googleAvailability, money } from "@/lib/seo/feeds";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Google Merchant Center product feed (RSS 2.0 + g: namespace). */
export async function GET() {
  const { items, skipped } = await feedItems();
  const brand = esc(siteConfig.brandMark);
  const category = esc(siteConfig.feeds.googleProductCategory);
  const entries = items.map((i) =>
    [
      "<item>",
      `<g:id>${esc(i.id)}</g:id>`,
      `<title>${esc(i.title)}</title>`,
      `<description>${esc(i.description)}</description>`,
      `<link>${esc(i.link)}</link>`,
      `<g:image_link>${esc(i.image)}</g:image_link>`,
      ...i.additionalImages.map(
        (a) => `<g:additional_image_link>${esc(a)}</g:additional_image_link>`,
      ),
      `<g:availability>${googleAvailability[i.availability]}</g:availability>`,
      `<g:price>${money(i.priceSen)}</g:price>`,
      i.salePriceSen !== null ? `<g:sale_price>${money(i.salePriceSen)}</g:sale_price>` : "",
      `<g:brand>${brand}</g:brand>`,
      i.mpn ? `<g:mpn>${esc(i.mpn)}</g:mpn>` : "<g:identifier_exists>no</g:identifier_exists>",
      `<g:condition>new</g:condition>`,
      `<g:google_product_category>${category}</g:google_product_category>`,
      i.productType ? `<g:product_type>${esc(i.productType)}</g:product_type>` : "",
      i.groupId ? `<g:item_group_id>${esc(i.groupId)}</g:item_group_id>` : "",
      "</item>",
    ]
      .filter(Boolean)
      .join(""),
  );
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${esc(siteConfig.name)}</title>
<link>${esc(absoluteUrl("/"))}</link>
<description>${esc(siteConfig.description)}</description>
<!-- ${items.length} items; left out until they have a price: ${skipped.noPrice}, a real photo: ${skipped.noPhoto} -->
${entries.join("\n")}
</channel>
</rss>
`;
  return new Response(body, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
