/**
 * Domain types used by pages and components. Rows from Supabase are mapped to
 * these in ./mappers.ts. Money is always integer **sen** (RM 1.00 = 100) so
 * totals never suffer floating-point errors; null price = "Request quote".
 */

import type { StockStatus } from "@/lib/supabase/types";

export type { StockStatus };

export type Sen = number;

export type PriceUnit = "each" | "set";

export type Faq = { question: string; answer: string };

export type ImageRef = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** True for category/default placeholder art — excluded from feeds and image sitemaps. */
  isPlaceholder: boolean;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  parentId: string | null;
  intro: string | null;
  buyingGuide: string | null;
  faqs: Faq[];
  metaTitle: string | null;
  metaDescription: string | null;
  sortOrder: number;
  updatedAt: string;
};

export type BulkTier = { minQty: number; priceSen: Sen; variantId: string | null };

export type Variant = {
  id: string;
  label: string;
  sku: string;
  priceSen: Sen | null;
  compareAtPriceSen: Sen | null;
  stock: StockStatus;
  /** Picture of this option, when it has its own; else null. */
  image: ImageRef | null;
};

export type Product = {
  kind: "product";
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortName: string;
  pattern: string | null;
  categoryId: string;
  categorySlug: string;
  /** A subcategory, or a second category the product is also shown in. */
  subcategorySlug: string | null;
  /** Brand name for structured data and feeds; may be empty. Never shown as a mark on the instrument. */
  brandMark: string;
  priceSen: Sen | null;
  compareAtPriceSen: Sen | null;
  isDeal: boolean;
  stock: StockStatus;
  material: string | null;
  finish: string | null;
  size: string | null;
  shortDescription: string | null;
  description: string | null;
  uses: string[];
  features: string[];
  careInstructions: string | null;
  faqs: Faq[];
  relatedSlugs: string[];
  synonyms: string[];
  metaTitle: string | null;
  metaDescription: string | null;
  isFeatured: boolean;
  sortOrder: number;
  variants: Variant[];
  /** Names of the choices, e.g. ["Size", "Head"]. Empty = one unnamed choice. */
  optionNames: string[];
  /** No option is preselected; the customer has to choose one. */
  optionRequired: boolean;
  /** What the price is for, when stated. */
  priceUnit: PriceUnit | null;
  bulkTiers: BulkTier[];
  /** Real photos only (may be empty). */
  images: ImageRef[];
  /** First real photo, or the category placeholder. Always present. */
  primaryImage: ImageRef;
  updatedAt: string;
};

export type KitItem = {
  productId: string;
  productSlug: string;
  variantId: string | null;
  qty: number;
};

export type Kit = {
  kind: "kit";
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  priceSen: Sen | null;
  compareAtPriceSen: Sen | null;
  isDeal: boolean;
  stock: StockStatus;
  categorySlug: string | null;
  faqs: Faq[];
  metaTitle: string | null;
  metaDescription: string | null;
  isFeatured: boolean;
  sortOrder: number;
  items: KitItem[];
  images: ImageRef[];
  primaryImage: ImageRef;
  updatedAt: string;
};

export type Catalog = {
  categories: Category[];
  products: Product[];
  kits: Kit[];
  /** "supabase" when read from the database, "fallback" when not configured. */
  source: "supabase" | "fallback";
};

export type PromoBarData = { id: string; message: string; href?: string; linkLabel?: string };

export type SiteSettings = {
  /** E.164 digits without "+": admin override or site.ts. */
  whatsappNumber: string;
  whatsappDisplay: string;
  /** Active promotion, else the site.ts promo bar (unless switched off), else none. */
  promoBar: PromoBarData | null;
};

/** Light card data for grids, search and client components. */
export type ProductSummary = {
  kind: "product" | "kit";
  id: string;
  slug: string;
  href: string;
  sku: string;
  name: string;
  pattern: string | null;
  categorySlug: string | null;
  priceSen: Sen | null;
  /** Lowest variant price when variants differ. */
  fromPrice: boolean;
  priceUnit: PriceUnit | null;
  compareAtPriceSen: Sen | null;
  isDeal: boolean;
  stock: StockStatus;
  image: ImageRef;
  hasVariants: boolean;
  sortOrder: number;
  synonyms: string[];
};
