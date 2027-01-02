import type { Kit, Product, ProductSummary } from "./types";

/** Category whose products are shown on /kits instead of their own category page. */
export const SETS_CATEGORY = "sets-kits";

/** True for sets, also when "Sets & Kits" is the product's second category. */
export function isSet(p: Pick<Product, "categorySlug" | "subcategorySlug">): boolean {
  return p.categorySlug === SETS_CATEGORY || p.subcategorySlug === SETS_CATEGORY;
}

export function categoryHref(slug: string): string {
  return slug === SETS_CATEGORY ? "/kits" : `/instruments/${slug}`;
}

export function productHref(slug: string): string {
  return `/product/${slug}`;
}

export function kitHref(slug: string): string {
  return `/kits#${slug}`;
}

export function toSummary(p: Product): ProductSummary {
  const variantPrices = p.variants.map((v) => v.priceSen).filter((n): n is number => n !== null);
  const lowestVariant = variantPrices.length ? Math.min(...variantPrices) : null;
  const priceSen = p.priceSen ?? lowestVariant;
  return {
    kind: "product",
    id: p.id,
    slug: p.slug,
    href: productHref(p.slug),
    sku: p.sku,
    name: p.name,
    pattern: p.pattern,
    categorySlug: p.categorySlug,
    priceSen,
    fromPrice: p.priceSen === null && new Set(variantPrices).size > 1,
    priceUnit: p.priceUnit,
    compareAtPriceSen: p.compareAtPriceSen,
    isDeal: p.isDeal,
    stock: p.stock,
    image: p.primaryImage,
    hasVariants: p.variants.length > 0,
    sortOrder: p.sortOrder,
    synonyms: p.synonyms,
  };
}

export function kitToSummary(k: Kit): ProductSummary {
  return {
    kind: "kit",
    id: k.id,
    slug: k.slug,
    href: kitHref(k.slug),
    sku: k.sku,
    name: k.name,
    pattern: null,
    categorySlug: k.categorySlug,
    priceSen: k.priceSen,
    fromPrice: false,
    priceUnit: null,
    compareAtPriceSen: k.compareAtPriceSen,
    isDeal: k.isDeal,
    stock: k.stock,
    image: k.primaryImage,
    hasVariants: false,
    sortOrder: k.sortOrder,
    synonyms: [],
  };
}
