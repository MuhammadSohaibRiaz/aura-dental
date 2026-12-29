import "server-only";
import { absoluteUrl, siteConfig } from "@/config/site";
import { getCatalog } from "@/lib/catalog/queries";
import { kitHref, productHref } from "@/lib/catalog/summary";
import { publicSku } from "@/lib/catalog/sku";
import type { StockStatus } from "@/lib/catalog/types";
import { senToDecimal } from "@/lib/utils/money";

/**
 * One flat list of sellable items for Google Merchant and Meta/TikTok
 * catalogues. Each variant is its own item (grouped by item_group_id).
 * Merchant listings need a real price and a real photo, so items without
 * both are left out instead of being sent with placeholders.
 */
export type FeedItem = {
  id: string;
  groupId: string | null;
  title: string;
  description: string;
  link: string;
  image: string;
  additionalImages: string[];
  availability: StockStatus;
  priceSen: number;
  salePriceSen: number | null;
  /** Catalogue code; null when the product has none (only an internal SKU). */
  mpn: string | null;
  productType: string;
  /** Null when the mark on the instrument is not confirmed. */
  brand: string | null;
};

export type FeedResult = { items: FeedItem[]; skipped: { noPrice: number; noPhoto: number } };

const clean = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, 4900);

/** Regular price + optional sale price from price/compare-at. */
function prices(price: number, compareAt: number | null) {
  return compareAt !== null && compareAt > price
    ? { priceSen: compareAt, salePriceSen: price }
    : { priceSen: price, salePriceSen: null };
}

export async function feedItems(): Promise<FeedResult> {
  const { products, kits, categories } = await getCatalog();
  const catName = new Map(categories.map((c) => [c.slug, c.name]));
  const items: FeedItem[] = [];
  let noPrice = 0;
  let noPhoto = 0;

  for (const p of products) {
    const photos = p.images.filter((i) => !i.isPlaceholder).map((i) => absoluteUrl(i.src));
    const base = {
      description: clean(p.description ?? p.shortDescription ?? p.name),
      link: absoluteUrl(productHref(p.slug)),
      productType: catName.get(p.categorySlug) ?? "",
      brand: p.brandMark || null,
    };
    const rows = p.variants.length
      ? p.variants.map((v) => ({
          id: v.sku,
          groupId: p.sku,
          title: `${p.name}, ${v.label}`,
          price: v.priceSen ?? p.priceSen,
          compareAt: v.compareAtPriceSen ?? (v.priceSen === null ? p.compareAtPriceSen : null),
          availability: v.stock,
          photo: v.image ? absoluteUrl(v.image.src) : photos[0],
        }))
      : [
          {
            id: p.sku,
            groupId: null,
            title: p.name,
            price: p.priceSen,
            compareAt: p.compareAtPriceSen,
            availability: p.stock,
            photo: photos[0],
          },
        ];
    for (const r of rows) {
      if (r.price === null) {
        noPrice++;
        continue;
      }
      const photo = r.photo;
      if (!photo) {
        noPhoto++;
        continue;
      }
      items.push({
        ...base,
        id: r.id,
        groupId: r.groupId,
        title: clean(r.title).slice(0, 150),
        image: photo,
        additionalImages: photos.filter((x) => x !== photo).slice(0, 10),
        availability: r.availability,
        mpn: publicSku(r.id),
        ...prices(r.price, r.compareAt),
      });
    }
  }

  for (const k of kits) {
    const photos = k.images.filter((i) => !i.isPlaceholder).map((i) => absoluteUrl(i.src));
    if (k.priceSen === null) {
      noPrice++;
      continue;
    }
    if (!photos.length) {
      noPhoto++;
      continue;
    }
    items.push({
      id: k.sku,
      groupId: null,
      title: clean(k.name).slice(0, 150),
      description: clean(k.description ?? k.shortDescription ?? k.name),
      link: absoluteUrl(kitHref(k.slug)),
      image: photos[0]!,
      additionalImages: photos.slice(1, 11),
      availability: k.stock,
      mpn: publicSku(k.sku),
      productType: "Sets & kits",
      brand: siteConfig.brandMark,
      ...prices(k.priceSen, k.compareAtPriceSen),
    });
  }

  return { items, skipped: { noPrice, noPhoto } };
}

export const money = (sen: number) => `${senToDecimal(sen)} ${siteConfig.currency}`;

export const googleAvailability: Record<StockStatus, string> = {
  in_stock: "in_stock",
  low: "in_stock",
  preorder: "preorder",
  out: "out_of_stock",
};

export const metaAvailability: Record<StockStatus, string> = {
  in_stock: "in stock",
  low: "in stock",
  preorder: "preorder",
  out: "out of stock",
};
