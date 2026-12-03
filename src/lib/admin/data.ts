import "server-only";
import type { AdminContext } from "./auth";

type Db = AdminContext["supabase"];

/** Fetch every row (PostgREST caps responses at 1000). */
export async function fetchAllRows<T>(
  run: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await run(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
    if (!data || data.length < 1000) return out;
  }
}

export async function listCategories(db: Db) {
  return fetchAllRows((from, to) =>
    db.from("categories").select("*").order("sort_order").order("name").range(from, to),
  );
}

export type AdminProductListItem = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  pattern: string | null;
  category_id: string;
  price: number | null;
  compare_at_price: number | null;
  stock: "in_stock" | "low" | "preorder" | "out";
  is_published: boolean;
  is_featured: boolean;
  updated_at: string;
  product_images: { id: string }[];
  product_variants: { price: number | null }[];
};

export async function listProducts(db: Db): Promise<AdminProductListItem[]> {
  return fetchAllRows((from, to) =>
    db
      .from("products")
      .select(
        "id, slug, sku, name, pattern, category_id, price, compare_at_price, stock, is_published, is_featured, updated_at, product_images(id), product_variants(price)",
      )
      .order("updated_at", { ascending: false })
      .range(from, to),
  ) as Promise<AdminProductListItem[]>;
}

export const needsPhoto = (p: { product_images: unknown[] }) => p.product_images.length === 0;
export const missingPrice = (p: {
  price: number | null;
  product_variants: { price: number | null }[];
}) => p.price === null && !p.product_variants.some((v) => v.price !== null);

export async function getProduct(db: Db, id: string) {
  const { data, error } = await db
    .from("products")
    .select("*, product_images(*), product_variants(*), bulk_price_tiers(*)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/** Light product list for pickers (kits, related products). */
export async function listProductOptions(db: Db) {
  return fetchAllRows((from, to) =>
    db
      .from("products")
      .select("id, slug, sku, name, product_variants(id, label, sku)")
      .order("name")
      .range(from, to),
  );
}
