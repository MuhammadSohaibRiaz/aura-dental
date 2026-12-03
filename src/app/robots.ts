import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";

/**
 * Crawl rules. Non-canonical hosts (Vercel previews, the vercel.app address once
 * the real domain is live) also get `X-Robots-Tag: noindex` from next.config.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/cart", "/search", "/*?q=", "/*?sort=", "/*?filter="],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/").replace(/\/$/, ""),
  };
}
