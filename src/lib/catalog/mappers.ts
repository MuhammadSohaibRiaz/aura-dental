import { imageSrc } from "@/lib/supabase/env";
import { toSen } from "@/lib/utils/money";
import type {
  BulkPriceTierRow,
  CategoryRow,
  Json,
  KitImageRow,
  KitItemRow,
  KitRow,
  ProductImageRow,
  ProductRow,
  ProductVariantRow,
} from "@/lib/supabase/types";
import { mapStorageImages, placeholderImage } from "./images";
import type { Category, Faq, Kit, Product } from "./types";

export type ProductRowWithRelations = ProductRow & {
  product_images: ProductImageRow[] | null;
  product_variants: ProductVariantRow[] | null;
  bulk_price_tiers: BulkPriceTierRow[] | null;
};

export type KitRowWithRelations = KitRow & {
  kit_items: KitItemRow[] | null;
  kit_images: KitImageRow[] | null;
};

function mapFaqs(value: Json): Faq[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((f) =>
    f &&
    typeof f === "object" &&
    !Array.isArray(f) &&
    typeof f.question === "string" &&
    typeof f.answer === "string"
      ? [{ question: f.question, answer: f.answer }]
      : [],
  );
}

const isDeal = (flag: boolean, price: number | null, compareAt: number | null) =>
  flag || (price !== null && compareAt !== null && compareAt > price);

export function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.short_name,
    parentId: row.parent_id,
    intro: row.intro,
    buyingGuide: row.buying_guide,
    faqs: mapFaqs(row.faqs),
    metaTitle: row.meta_title,
    metaDescription: row.meta_description,
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
  };
}

export function mapProduct(
  row: ProductRowWithRelations,
  categorySlugById: Map<string, string>,
): Product {
  const categorySlug = categorySlugById.get(row.category_id) ?? "";
  const priceSen = toSen(row.price);
  const compareAtPriceSen = toSen(row.compare_at_price);
  const images = mapStorageImages(row.product_images);
  // Both new columns are missing until script 018 has run.
  const imageFor = (path: string | null | undefined) =>
    path ? (images.find((i) => i.src === imageSrc(path)) ?? null) : null;
  const variants = [...(row.product_variants ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((v) => ({
      id: v.id,
      label: v.label,
      sku: v.sku,
      priceSen: toSen(v.price),
      compareAtPriceSen: toSen(v.compare_at_price),
      stock: v.stock,
      image: imageFor(v.image_path),
    }));
  const bulkTiers = [...(row.bulk_price_tiers ?? [])]
    .sort((a, b) => a.min_qty - b.min_qty)
    .map((t) => ({ minQty: t.min_qty, priceSen: toSen(t.price) ?? 0, variantId: t.variant_id }));

  return {
    kind: "product",
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    shortName: row.short_name ?? row.name,
    pattern: row.pattern,
    categoryId: row.category_id,
    categorySlug,
    subcategorySlug: row.subcategory_id ? (categorySlugById.get(row.subcategory_id) ?? null) : null,
    brandMark: row.brand_mark,
    priceSen,
    compareAtPriceSen,
    isDeal: isDeal(row.is_deal, priceSen, compareAtPriceSen),
    stock: row.stock,
    material: row.material,
    finish: row.finish,
    size: row.size,
    shortDescription: row.short_description,
    description: row.description,
    uses: row.uses ?? [],
    features: row.features ?? [],
    careInstructions: row.care_instructions,
    faqs: mapFaqs(row.faqs),
    relatedSlugs: row.related_slugs ?? [],
    synonyms: row.synonyms ?? [],
    metaTitle: row.meta_title,
    metaDescription: row.meta_description,
    isFeatured: row.is_featured,
    sortOrder: row.sort_order,
    variants,
    optionNames: row.option_names ?? [],
    // Both columns are missing until script 024 has run.
    optionRequired: row.option_required ?? false,
    priceUnit: row.price_unit ?? null,
    bulkTiers,
    images,
    primaryImage: images[0] ?? placeholderImage(row.name),
    updatedAt: row.updated_at,
  };
}

export function mapKit(
  row: KitRowWithRelations,
  categorySlugById: Map<string, string>,
  productSlugById: Map<string, string>,
): Kit {
  const categorySlug = row.category_id ? (categorySlugById.get(row.category_id) ?? null) : null;
  const priceSen = toSen(row.price);
  const compareAtPriceSen = toSen(row.compare_at_price);
  const images = mapStorageImages(row.kit_images);
  return {
    kind: "kit",
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    shortDescription: row.short_description,
    description: row.description,
    priceSen,
    compareAtPriceSen,
    isDeal: isDeal(false, priceSen, compareAtPriceSen),
    stock: row.stock,
    categorySlug,
    faqs: mapFaqs(row.faqs),
    metaTitle: row.meta_title,
    metaDescription: row.meta_description,
    isFeatured: row.is_featured,
    sortOrder: row.sort_order,
    // Items whose product is unpublished are dropped (RLS hides the product).
    items: [...(row.kit_items ?? [])]
      .sort((a, b) => a.sort_order - b.sort_order)
      .flatMap((i) => {
        const productSlug = productSlugById.get(i.product_id);
        return productSlug
          ? [{ productId: i.product_id, productSlug, variantId: i.variant_id, qty: i.qty }]
          : [];
      }),
    images,
    primaryImage: images[0] ?? placeholderImage(row.name),
    updatedAt: row.updated_at,
  };
}
