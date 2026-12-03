import "server-only";
import type { KitFormValues, ProductOption } from "@/components/admin/kit-editor";
import type { AdminContext } from "./auth";
import { listCategories, listProductOptions } from "./data";

export const emptyKitForm: KitFormValues = {
  name: "",
  slug: "",
  sku: "",
  shortDescription: "",
  description: "",
  price: "",
  compareAtPrice: "",
  stock: "in_stock",
  categoryId: "",
  isFeatured: false,
  isPublished: false,
  sortOrder: "0",
  items: [{ productId: "", variantId: "", qty: "1" }],
};

export async function kitEditorOptions(db: AdminContext["supabase"]) {
  const [products, categories] = await Promise.all([listProductOptions(db), listCategories(db)]);
  return {
    products: products.map((p): ProductOption => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      variants: (p.product_variants ?? []).map((v) => ({ id: v.id, label: v.label, sku: v.sku })),
    })),
    categories: categories.filter((c) => !c.parent_id).map((c) => ({ id: c.id, name: c.name })),
  };
}
