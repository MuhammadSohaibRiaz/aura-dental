import "server-only";
import { getCatalog } from "@/lib/catalog/queries";
import { kitHref, productHref } from "@/lib/catalog/summary";
import { itemKey, type CartIndex } from "./pricing";

/** Compact price list of everything that can be carted, built from the cached catalogue. */
export async function getCartIndex(): Promise<CartIndex> {
  const { products, kits } = await getCatalog();
  const index: CartIndex = {};
  for (const p of products) {
    index[itemKey("product", p.id)] = {
      kind: "product",
      id: p.id,
      sku: p.sku,
      name: p.name,
      href: productHref(p.slug),
      image: p.primaryImage,
      priceSen: p.priceSen,
      stock: p.stock,
      variants: p.variants.map((v) => ({
        id: v.id,
        label: v.label,
        sku: v.sku,
        priceSen: v.priceSen,
        stock: v.stock,
        ...(v.image ? { image: v.image } : {}),
      })),
      tiers: p.bulkTiers,
    };
  }
  for (const k of kits) {
    index[itemKey("kit", k.id)] = {
      kind: "kit",
      id: k.id,
      sku: k.sku,
      name: k.name,
      href: kitHref(k.slug),
      image: k.primaryImage,
      priceSen: k.priceSen,
      stock: k.stock,
      variants: [],
      tiers: [],
    };
  }
  return index;
}
