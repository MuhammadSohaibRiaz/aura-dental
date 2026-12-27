import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fallbackCategories } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getPublicClient } from "@/lib/supabase/public-client";
import type { RedirectRow } from "@/lib/supabase/types";
import {
  mapCategory,
  mapKit,
  mapProduct,
  type KitRowWithRelations,
  type ProductRowWithRelations,
} from "./mappers";
import { CACHE_TAGS } from "./tags";
import type { Catalog, Category, Kit, Product, SiteSettings } from "./types";

/** PostgREST returns at most 1000 rows per request on Supabase; page through. */
const PAGE = 1000;

async function fetchAll<T>(
  run: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await run(from, from + PAGE - 1);
    if (error) throw new Error(`Supabase query failed: ${error.message}`);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) return rows;
  }
}

function fallbackCatalog(): Catalog {
  const now = new Date(0).toISOString();
  return {
    source: "fallback",
    categories: fallbackCategories.map((c, i) => ({
      id: c.slug,
      slug: c.slug,
      name: c.name,
      shortName: null,
      parentId: null,
      intro: null,
      buyingGuide: null,
      faqs: [],
      metaTitle: null,
      metaDescription: null,
      sortOrder: (i + 1) * 10,
      updatedAt: now,
    })),
    products: [],
    kits: [],
  };
}

/**
 * The whole published catalogue as one cached snapshot. Read at build time and
 * refreshed on demand via revalidateTag('catalog'). Throws on Supabase errors
 * so a broken build never ships an empty shop; during background revalidation
 * the previous snapshot keeps serving.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.catalog);

  if (!isSupabaseConfigured) return fallbackCatalog();
  const db = getPublicClient();

  const [categoryRows, productRows, kitRows] = await Promise.all([
    fetchAll((from, to) =>
      db.from("categories").select("*").order("sort_order").order("name").range(from, to),
    ),
    fetchAll((from, to) =>
      db
        .from("products")
        .select("*, product_images(*), product_variants(*), bulk_price_tiers(*)")
        .order("sort_order")
        .order("name")
        .range(from, to),
    ),
    fetchAll((from, to) =>
      db
        .from("kits")
        .select("*, kit_items(*), kit_images(*)")
        .order("sort_order")
        .order("name")
        .range(from, to),
    ),
  ]);

  const categories = categoryRows.map(mapCategory);
  const categorySlugById = new Map(categories.map((c) => [c.id, c.slug]));
  const products = (productRows as ProductRowWithRelations[])
    .map((r) => mapProduct(r, categorySlugById))
    .filter((p) => p.categorySlug !== "");
  const productSlugById = new Map(products.map((p) => [p.id, p.slug]));
  const kits = (kitRows as KitRowWithRelations[]).map((r) =>
    mapKit(r, categorySlugById, productSlugById),
  );

  return { source: "supabase", categories, products, kits };
}

// ---------------------------------------------------------------------------
// Selectors (plain functions over the cached snapshot)
// ---------------------------------------------------------------------------

export async function getTopCategories(): Promise<Category[]> {
  return (await getCatalog()).categories.filter((c) => c.parentId === null);
}

/**
 * Top-level categories that have products: the only ones linked from the menu,
 * footer, grids and related links. Without a database every category is listed.
 */
export async function getActiveCategories(): Promise<Category[]> {
  const [{ source }, top, counts] = await Promise.all([
    getCatalog(),
    getTopCategories(),
    getCategoryProductCounts(),
  ]);
  return source === "fallback" ? top : top.filter((c) => (counts.get(c.slug) ?? 0) > 0);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return (await getCatalog()).categories.find((c) => c.slug === slug) ?? null;
}

export async function getSubcategories(parentId: string): Promise<Category[]> {
  return (await getCatalog()).categories.filter((c) => c.parentId === parentId);
}

export async function getProductsInCategory(categorySlug: string): Promise<Product[]> {
  return (await getCatalog()).products.filter(
    (p) => p.categorySlug === categorySlug || p.subcategorySlug === categorySlug,
  );
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return (await getCatalog()).products.find((p) => p.slug === slug) ?? null;
}

export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  const bySlug = new Map((await getCatalog()).products.map((p) => [p.slug, p]));
  return slugs.flatMap((s) => bySlug.get(s) ?? []);
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  return (await getCatalog()).products.filter((p) => p.isFeatured).slice(0, limit);
}

export async function getDeals(): Promise<{ products: Product[]; kits: Kit[] }> {
  const { products, kits } = await getCatalog();
  return { products: products.filter((p) => p.isDeal), kits: kits.filter((k) => k.isDeal) };
}

export async function getKits(): Promise<Kit[]> {
  return (await getCatalog()).kits;
}

export async function getKitBySlug(slug: string): Promise<Kit | null> {
  return (await getCatalog()).kits.find((k) => k.slug === slug) ?? null;
}

/** Kits that include a product ("complete the kit"). */
export async function getKitsContaining(productId: string): Promise<Kit[]> {
  return (await getCatalog()).kits.filter((k) => k.items.some((i) => i.productId === productId));
}

/** Product counts per category slug (top-level counts include subcategories). */
export async function getCategoryProductCounts(): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  for (const p of (await getCatalog()).products) {
    counts.set(p.categorySlug, (counts.get(p.categorySlug) ?? 0) + 1);
    if (p.subcategorySlug) counts.set(p.subcategorySlug, (counts.get(p.subcategorySlug) ?? 0) + 1);
  }
  return counts;
}

// ---------------------------------------------------------------------------
// Settings & redirects (separate tags: they change independently)
// ---------------------------------------------------------------------------

/**
 * Effective site settings: admin overrides from Supabase on top of
 * src/config/site.ts. cacheLife("hours") so promotion start/end dates take
 * effect within the hour even without an admin save.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.settings);

  const cfg = siteConfig;
  const defaults: SiteSettings = {
    whatsappNumber: cfg.contact.whatsappNumber,
    whatsappDisplay: cfg.contact.phoneDisplay,
    promoBar: cfg.promoBar.enabled && cfg.promoBar.message ? { ...cfg.promoBar } : null,
  };
  if (!isSupabaseConfigured) return defaults;

  const db = getPublicClient();
  const [{ data: settings, error }, { data: promos, error: pErr }] = await Promise.all([
    db.from("site_settings").select("key, value"),
    db
      .from("promotions")
      .select("id, message, href, link_label, starts_at, ends_at, updated_at")
      .eq("is_active", true)
      .order("updated_at", { ascending: false }),
  ]);
  if (error) throw new Error(`Supabase query failed: ${error.message}`);
  if (pErr) throw new Error(`Supabase query failed: ${pErr.message}`);
  const get = (key: string) => settings?.find((r) => r.key === key)?.value ?? null;

  const wa = get("whatsapp_number");
  const override = typeof wa === "string" ? wa.replace(/D/g, "") : "";

  const now = Date.now();
  const live = (promos ?? []).find(
    (p) =>
      (!p.starts_at || Date.parse(p.starts_at) <= now) &&
      (!p.ends_at || Date.parse(p.ends_at) > now),
  );
  const defaultPromoOn = get("default_promo_enabled") !== false;

  return {
    whatsappNumber: override.length >= 9 ? override : defaults.whatsappNumber,
    whatsappDisplay: override.length >= 9 ? `+${override}` : defaults.whatsappDisplay,
    promoBar: live
      ? {
          id: `promo-${live.id}-${Date.parse(live.updated_at)}`,
          message: live.message,
          href: live.href ?? undefined,
          linkLabel: live.link_label ?? undefined,
        }
      : defaultPromoOn
        ? defaults.promoBar
        : null,
  };
}

export async function getRedirects(): Promise<
  Pick<RedirectRow, "from_path" | "to_path" | "status_code">[]
> {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.redirects);

  if (!isSupabaseConfigured) return [];
  return fetchAll((from, to) =>
    getPublicClient()
      .from("redirects")
      .select("from_path, to_path, status_code")
      .order("from_path")
      .range(from, to),
  );
}
