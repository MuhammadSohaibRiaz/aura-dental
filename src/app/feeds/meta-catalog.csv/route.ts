import { siteConfig } from "@/config/site";
import { feedItems, metaAvailability, money } from "@/lib/seo/feeds";

const cell = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** Meta (Facebook/Instagram) and TikTok catalogue feed (CSV). */
export async function GET() {
  const { items } = await feedItems();
  const header = [
    "id",
    "title",
    "description",
    "availability",
    "condition",
    "price",
    "sale_price",
    "link",
    "image_link",
    "additional_image_link",
    "brand",
    "item_group_id",
    "google_product_category",
    "product_type",
  ];
  const rows = items.map((i) =>
    [
      i.id,
      i.title,
      i.description,
      metaAvailability[i.availability],
      "new",
      money(i.priceSen),
      i.salePriceSen !== null ? money(i.salePriceSen) : "",
      i.link,
      i.image,
      i.additionalImages.join(","),
      siteConfig.brandMark,
      i.groupId ?? "",
      siteConfig.feeds.googleProductCategory,
      i.productType,
    ]
      .map((v) => cell(String(v)))
      .join(","),
  );
  return new Response([header.join(","), ...rows].join("\n") + "\n", {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
