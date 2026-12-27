import { siteConfig } from "@/config/site";
import { getFeaturedProducts } from "@/lib/catalog/queries";
import { ogCard, OG_SIZE } from "@/lib/seo/og";

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = OG_SIZE;
export const contentType = "image/png";

/** Default share image for every page without its own. */
export default async function Image() {
  const photo = (await getFeaturedProducts()).flatMap((p) => p.images)[0];
  return ogCard({
    eyebrow: "Dental instruments Malaysia",
    title: siteConfig.tagline,
    details: `Stainless-steel hand instruments stamped with the ${siteConfig.brandMark} mark`,
    image: photo,
  });
}
