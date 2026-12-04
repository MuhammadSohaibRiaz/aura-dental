import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** Web app manifest: name and brand icons (public/brand). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.brandMark,
    description: siteConfig.description,
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#13324b",
    icons: [
      { src: "/brand/aura9-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/aura9-icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/aura9-icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
