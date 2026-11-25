import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";

// Phase 1 baseline. Phase 5 adds param-duplicate rules and split sitemaps.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/cart", "/search"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
