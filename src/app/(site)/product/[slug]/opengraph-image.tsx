import { getProductBySlug } from "@/lib/catalog/queries";
import { publicSku } from "@/lib/catalog/sku";
import { formatSen, unitSuffix } from "@/lib/utils/money";
import { ogCard, OG_SIZE } from "@/lib/seo/og";

export const alt = "Dental instrument";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return ogCard({ title: "Dental instruments", details: "Delivered across Malaysia" });

  const variantPrices = p.variants.map((v) => v.priceSen).filter((n): n is number => n !== null);
  const price = p.priceSen ?? (variantPrices.length ? Math.min(...variantPrices) : null);
  const priceText =
    price === null
      ? "Request a quote"
      : `${p.priceSen === null ? "From " : ""}${formatSen(price)}${unitSuffix(p.priceUnit)}`;
  return ogCard({
    eyebrow: p.pattern ?? undefined,
    title: p.name,
    details: [publicSku(p.sku) ? `SKU ${p.sku}` : null, priceText].filter(Boolean).join(" · "),
    image: p.primaryImage,
  });
}
