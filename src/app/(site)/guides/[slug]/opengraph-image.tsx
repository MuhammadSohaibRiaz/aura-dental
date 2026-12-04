import { placeholderImage } from "@/lib/catalog/images";
import { getGuide } from "@/lib/guides/registry";
import { ogCard, OG_SIZE } from "@/lib/seo/og";

export const alt = "Buying guide";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  return ogCard({
    eyebrow: "Buying guide",
    title: guide?.seoTitle ?? "Dental instrument buying guide",
    details: guide ? `${guide.readingMinutes} min read` : undefined,
    image: placeholderImage(guide?.categories[0] ?? "default", ""),
  });
}
