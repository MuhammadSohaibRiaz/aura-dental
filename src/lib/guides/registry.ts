import type { ComponentType } from "react";

/**
 * Published buying guides. Content lives in content/guides/<slug>.mdx; this
 * file holds the metadata (no frontmatter parsing needed) and the internal
 * links used for "related guides" on category and product pages.
 * Only finished, reviewed guides belong here; outlines live in docs/.
 */
export type GuideMeta = {
  slug: string;
  title: string;
  /** ≤ 60 chars incl. site name suffix is applied by pageTitle(). */
  seoTitle: string;
  description: string;
  published: string; // YYYY-MM-DD
  updated: string; // YYYY-MM-DD
  readingMinutes: number;
  /** Categories this guide helps with (shows the guide on those pages). */
  categories: string[];
  /** Products featured in the guide. */
  products: string[];
  /** Clinical reviewer, only once a real dentist has reviewed it. */
  reviewer?: { name: string; credentials: string };
};

export const GUIDES: GuideMeta[] = [
  {
    slug: "how-to-choose-dental-extraction-forceps",
    title: "How to choose dental extraction forceps: upper vs lower, and figure numbers explained",
    seoTitle: "How to Choose Dental Extraction Forceps",
    description:
      "A practical guide to extraction forceps: English vs American pattern, upper vs lower designs, what figure numbers mean, and how to build a basic forceps set.",
    published: "2026-12-04",
    updated: "2027-01-02",
    readingMinutes: 6,
    categories: ["extraction-forceps", "elevators-luxators"],
    products: [
      "root-extraction-forceps",
      "extraction-forceps-set-10-pcs-premium",
      "extraction-forceps-fig-1-upper-incisors-canines",
      "extraction-forceps-fig-4-lower-incisors-canines",
      "extraction-forceps-fig-17-upper-molars-right",
      "extraction-forceps-fig-18-upper-molars-left",
    ],
  },
  {
    slug: "perforated-vs-solid-impression-trays",
    title: "Perforated vs solid impression trays: which stainless-steel tray to use",
    seoTitle: "Perforated vs Solid Impression Trays",
    description:
      "How perforated, mesh, solid and partial stainless-steel impression trays differ, which materials suit each, how to size them and how to care for them.",
    published: "2026-12-04",
    updated: "2027-01-02",
    readingMinutes: 7,
    categories: ["impression-trays"],
    products: [
      "impression-trays-set-8-pcs",
      "impression-tray-set-perforated-8-pcs",
      "impression-tray-set-mesh-8-pcs",
      "impression-tray-set-solid-8-pcs",
      "impression-tray-set-solid-partial-10-pcs",
    ],
  },
];

export const guideHref = (slug: string) => `/guides/${slug}`;

export function getGuide(slug: string): GuideMeta | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function guidesForCategory(categorySlug: string): GuideMeta[] {
  return GUIDES.filter((g) => g.categories.includes(categorySlug));
}

export function guidesForProduct(productSlug: string, categorySlug: string): GuideMeta[] {
  return GUIDES.filter(
    (g) => g.products.includes(productSlug) || g.categories.includes(categorySlug),
  );
}

/** MDX module loaders (static paths so the bundler includes each file). */
export const GUIDE_LOADERS: Record<string, () => Promise<{ default: ComponentType }>> = {
  "how-to-choose-dental-extraction-forceps": () =>
    import("@content/guides/how-to-choose-dental-extraction-forceps.mdx"),
  "perforated-vs-solid-impression-trays": () =>
    import("@content/guides/perforated-vs-solid-impression-trays.mdx"),
};

/** "4 December 2026" (fixed dates only, so it is safe in prerendered pages). */
export function formatGuideDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
