import { imageSrc } from "@/lib/supabase/env";
import type { ImageRef } from "./types";

/** Placeholder art size (public/placeholders/default.svg). */
const PLACEHOLDER_SIZE = 800;

/** Neutral "Photo coming soon" picture for products that have no photo yet. */
export function placeholderImage(alt: string): ImageRef {
  return {
    src: "/placeholders/default.svg",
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

/** Image rows → ImageRefs in display order. Uploads are ≤1600 px square by default. */
export function mapStorageImages(rows: ImageRowLike[] | null | undefined): ImageRef[] {
  return [...(rows ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((r) => ({
      src: imageSrc(r.storage_path),
      alt: r.alt,
      width: r.width ?? 1600,
      height: r.height ?? 1600,
      isPlaceholder: false,
    }));
}
