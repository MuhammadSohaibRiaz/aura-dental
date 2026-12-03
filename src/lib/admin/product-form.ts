import "server-only";
import type { ProductFormValues } from "@/components/admin/product-editor";
import type { getProduct } from "./data";

const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));

export const emptyProductForm: ProductFormValues = {
  name: "",
  shortName: "",
  slug: "",
  sku: "",
  pattern: "",
  categoryId: "",
  subcategoryId: "",
  price: "",
  compareAtPrice: "",
  stock: "in_stock",
  material: "",
  finish: "",
  size: "",
  shortDescription: "",
  description: "",
  uses: "",
  features: "",
  careInstructions: "",
  faqs: [],
  relatedSlugs: "",
  synonyms: "",
  metaTitle: "",
  metaDescription: "",
  isFeatured: false,
  isDeal: false,
  isPublished: false,
  sortOrder: "0",
  variants: [],
  tiers: [],
};

type ProductRowFull = NonNullable<Awaited<ReturnType<typeof getProduct>>>;

export function toFormValues(p: ProductRowFull): ProductFormValues {
  const faqs = Array.isArray(p.faqs)
    ? (p.faqs as { question?: unknown; answer?: unknown }[]).map((f) => ({
        question: s(f?.question),
        answer: s(f?.answer),
      }))
    : [];
  return {
    id: p.id,
    name: p.name,
    shortName: s(p.short_name),
    slug: p.slug,
    sku: p.sku,
    pattern: s(p.pattern),
    categoryId: p.category_id,
    subcategoryId: s(p.subcategory_id),
    price: s(p.price),
    compareAtPrice: s(p.compare_at_price),
    stock: p.stock,
    material: s(p.material),
    finish: s(p.finish),
    size: s(p.size),
    shortDescription: s(p.short_description),
    description: s(p.description),
    uses: (p.uses ?? []).join("\n"),
    features: (p.features ?? []).join("\n"),
    careInstructions: s(p.care_instructions),
    faqs,
    relatedSlugs: (p.related_slugs ?? []).join(", "),
    synonyms: (p.synonyms ?? []).join(", "),
    metaTitle: s(p.meta_title),
    metaDescription: s(p.meta_description),
    isFeatured: p.is_featured,
    isDeal: p.is_deal,
    isPublished: p.is_published,
    sortOrder: s(p.sort_order),
    variants: [...(p.product_variants ?? [])]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((v) => ({
        id: v.id,
        label: v.label,
        sku: v.sku,
        price: s(v.price),
        compareAtPrice: s(v.compare_at_price),
        stock: v.stock,
      })),
    tiers: [...(p.bulk_price_tiers ?? [])]
      .sort((a, b) => a.min_qty - b.min_qty)
      .map((t) => ({ minQty: s(t.min_qty), price: s(t.price), variantId: s(t.variant_id) })),
  };
}
