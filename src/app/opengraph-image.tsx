import { siteConfig } from "@/config/site";
import { ogCard, OG_SIZE } from "@/lib/seo/og";

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = OG_SIZE;
export const contentType = "image/png";

/** Default share image for every page without its own. */
export default async function Image() {
  return ogCard({
    eyebrow: "Dental instruments Malaysia",
    title: siteConfig.tagline,
    details: `Stainless-steel hand instruments stamped with the ${siteConfig.brandMark} mark`,
    image: {
      src: "/placeholders/extraction-forceps.svg",
      alt: "",
      width: 800,
      height: 800,
      isPlaceholder: true,
    },
  });
}
