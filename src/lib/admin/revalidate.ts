import "server-only";
import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/catalog/tags";

/**
 * Call at the end of every admin Server Action that changes public data.
 * updateTag expires the cache immediately, so the admin sees the change on
 * the very next page view (read-your-own-writes).
 */
export function refreshPublicSite(...tags: (keyof typeof CACHE_TAGS)[]) {
  for (const t of tags.length ? tags : (["catalog"] as const)) updateTag(CACHE_TAGS[t]);
}
