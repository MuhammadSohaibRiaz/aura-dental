import { fallbackCategories } from "@/config/navigation";
import { storagePublicUrl } from "@/lib/supabase/env";
import type { ImageRef } from "./types";

/** Placeholder art size (public/placeholders/*.svg). */
const PLACEHOLDER_SIZE = 800;

/** Categories that have their own placeholder in public/placeholders/<slug>.svg. */
const PLACEHOLDER_SLUGS = new Set(fallbackCategories.map((c) => c.slug));

/** Category placeholder, or public/placeholders/default.svg for unknown categories. */
export function placeholderImage(categorySlug: string | null, alt: string): ImageRef {
  const file =
    categorySlug && PLACEHOLDER_SLUGS.has(categorySlug) ? `${categorySlug}.svg` : "default.svg";
  return {
    src: `/placeholders/${file}`,
    alt,
    width: PLACEHOLDER_SIZE,
    height: PLACEHOLDER_SIZE,
    isPlaceholder: true,
  };
}

type ImageRowLike = {
  storage_path: string;
  alt: string;
  width: number | null;
  height: number | null;
  sort_order: number;
};

/** Storage rows → ImageRefs in display order. Uploads are ≤1600 px square by default. */
export function mapStorageImages(rows: ImageRowLike[] | null | undefined): ImageRef[] {
  return [...(rows ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((r) => ({
      src: storagePublicUrl(r.storage_path),
      alt: r.alt,
      width: r.width ?? 1600,
      height: r.height ?? 1600,
      isPlaceholder: false,
    }));
}
