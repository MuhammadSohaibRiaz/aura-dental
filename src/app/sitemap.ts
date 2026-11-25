import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";

// Phase 1 baseline (home only). Phase 5 generates split sitemaps from Supabase data.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 }];
}
