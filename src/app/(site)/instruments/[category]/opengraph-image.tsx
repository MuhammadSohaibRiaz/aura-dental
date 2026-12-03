import { getCategoryBySlug, getProductsInCategory } from "@/lib/catalog/queries";
import { placeholderImage } from "@/lib/catalog/images";
import { ogCard, OG_SIZE } from "@/lib/seo/og";

export const alt = "Instrument category";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const [category, products] = await Promise.all([
    getCategoryBySlug(slug),
    getProductsInCategory(slug),
  ]);
  const photo = products.flatMap((p) => p.images)[0];
  return ogCard({
    eyebrow: "Dental instruments Malaysia",
    title: category?.name ?? "Dental instruments",
    details: products.length
      ? `${products.length} instruments · figure numbers & prices`
      : "Ask us on WhatsApp for availability",
    image: photo ?? placeholderImage(slug, ""),
  });
}
