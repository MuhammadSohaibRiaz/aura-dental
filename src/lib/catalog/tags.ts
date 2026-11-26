/**
 * Cache tags. The public catalogue is one consistent snapshot (categories,
 * products, kits) tagged `catalog`, so related products, kits, navigation,
 * sitemaps and feeds never disagree after an edit. /api/revalidate marks the
 * snapshot stale; pages refresh on their next visit (stale-while-revalidate),
 * and the last good version keeps serving if Supabase is unreachable.
 */
export const CACHE_TAGS = {
  catalog: "catalog",
  settings: "settings",
  redirects: "redirects",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

export const ALL_CACHE_TAGS: CacheTag[] = Object.values(CACHE_TAGS);
