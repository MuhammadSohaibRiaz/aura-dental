"use server";

import { fail, requireAdmin, type ActionResult } from "@/lib/admin/auth";
import { refreshPublicSite } from "@/lib/admin/revalidate";
import { productSchema, zodMessage, type ProductPayload } from "@/lib/admin/schemas";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/env";

type PgError = { code?: string; message: string; details?: string | null };

function friendly(e: PgError): string {
  if (e.code === "23505") {
    if (/slug/.test(e.message)) return "Another product already uses this slug.";
    if (/sku/.test(e.message)) return "That SKU is already used by another product or option.";
    return "This would create a duplicate.";
  }
  if (e.code === "23503")
    return "This item is used elsewhere (for example in a kit). Remove it there first.";
  if (e.code === "23514") return `A value is out of range (${e.message}).`;
  return e.message;
}

async function addRedirect(
  db: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  from: string,
  to: string,
) {
  if (from === to) return;
  // A page now lives at `to`: drop any redirect that would shadow it.
  await db.from("redirects").delete().eq("from_path", to);
  await db.from("redirects").upsert({ from_path: from, to_path: to }, { onConflict: "from_path" });
}

export async function saveProduct(
  payload: ProductPayload,
): Promise<ActionResult<{ id: string; slug: string }>> {
  const { supabase: db } = await requireAdmin();
  const parsed = productSchema.safeParse(payload);
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const p = parsed.data;

  const row = {
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    short_name: p.shortName,
    pattern: p.pattern,
    category_id: p.categoryId,
    subcategory_id: p.subcategoryId,
    price: p.price,
    compare_at_price: p.compareAtPrice,
    stock: p.stock,
    material: p.material,
    finish: p.finish,
    size: p.size,
    short_description: p.shortDescription,
    description: p.description,
    uses: p.uses,
    features: p.features,
    care_instructions: p.careInstructions,
    faqs: p.faqs,
    related_slugs: p.relatedSlugs,
    synonyms: p.synonyms,
    meta_title: p.metaTitle,
    meta_description: p.metaDescription,
    is_featured: p.isFeatured,
    is_deal: p.isDeal,
    is_published: p.isPublished,
    sort_order: p.sortOrder,
  };

  let id = p.id;
  let oldSlug: string | null = null;
  if (id) {
    const { data: existing } = await db.from("products").select("slug").eq("id", id).maybeSingle();
    if (!existing) return fail("Product not found.");
    oldSlug = existing.slug;
    const { error } = await db.from("products").update(row).eq("id", id);
    if (error) return fail(friendly(error));
  } else {
    const { data, error } = await db.from("products").insert(row).select("id").single();
    if (error) return fail(friendly(error));
    id = data.id;
  }

  // Variants: matched by id, so kits that reference them keep working.
  const { data: current } = await db.from("product_variants").select("id").eq("product_id", id);
  const keep = new Set(p.variants.flatMap((v) => (v.id ? [v.id] : [])));
  const removed = (current ?? []).map((v) => v.id).filter((vid) => !keep.has(vid));
  if (removed.length) {
    const { error } = await db.from("product_variants").delete().in("id", removed);
    if (error)
      return fail(
        error.code === "23503"
          ? "An option you removed is used in a kit. Remove it from the kit first."
          : friendly(error),
      );
  }
  for (const [i, v] of p.variants.entries()) {
    const vrow = {
      label: v.label,
      sku: v.sku,
      price: v.price,
      compare_at_price: v.compareAtPrice,
      stock: v.stock,
      sort_order: (i + 1) * 10,
    };
    const { error } = v.id
      ? await db.from("product_variants").update(vrow).eq("id", v.id).eq("product_id", id)
      : await db.from("product_variants").insert({ ...vrow, product_id: id });
    if (error) return fail(`Option ${i + 1}: ${friendly(error)}`);
  }

  // Bulk tiers: replaced as a set (only tiers for saved options are kept).
  const { error: delTiers } = await db.from("bulk_price_tiers").delete().eq("product_id", id);
  if (delTiers) return fail(friendly(delTiers));
  const tiers = p.tiers.filter((t) => t.variantId === null || keep.has(t.variantId));
  if (tiers.length) {
    const { error } = await db.from("bulk_price_tiers").insert(
      tiers.map((t) => ({
        product_id: id,
        variant_id: t.variantId,
        min_qty: t.minQty,
        price: t.price,
      })),
    );
    if (error) return fail(`Bulk tiers: ${friendly(error)}`);
  }

  if (oldSlug && oldSlug !== p.slug) {
    await addRedirect(db, `/product/${oldSlug}`, `/product/${p.slug}`);
    refreshPublicSite("catalog", "redirects");
  } else {
    refreshPublicSite("catalog");
  }
  return { ok: true, data: { id, slug: p.slug } };
}

export async function setProductPublished(id: string, published: boolean): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const { error } = await db.from("products").update({ is_published: published }).eq("id", id);
  if (error) return fail(friendly(error));
  refreshPublicSite("catalog");
  return { ok: true };
}

export async function duplicateProduct(id: string): Promise<ActionResult<{ id: string }>> {
  const { supabase: db } = await requireAdmin();
  const { data: src, error } = await db
    .from("products")
    .select("*, product_variants(*), bulk_price_tiers(*)")
    .eq("id", id)
    .maybeSingle();
  if (error || !src) return fail("Product not found.");

  let slug = `${src.slug}-copy`;
  for (let n = 2; ; n++) {
    const { data: taken } = await db.from("products").select("id").eq("slug", slug).maybeSingle();
    if (!taken) break;
    slug = `${src.slug}-copy-${n}`;
  }
  const suffix = slug.slice(src.slug.length).toUpperCase(); // "-COPY", "-COPY-2"

  const {
    id: _id,
    created_at: _c,
    updated_at: _u,
    product_variants: variants,
    bulk_price_tiers: tiers,
    ...rest
  } = src;
  void _id;
  void _c;
  void _u;
  const { data: copy, error: insErr } = await db
    .from("products")
    .insert({
      ...rest,
      slug,
      sku: `${src.sku}${suffix}`,
      name: `${src.name} (copy)`,
      is_published: false,
      is_featured: false,
      source_ref: src.source_ref ? `copy of ${src.source_ref}` : `copy of ${src.sku}`,
    })
    .select("id")
    .single();
  if (insErr) return fail(friendly(insErr));

  const idMap = new Map<string, string>();
  for (const v of variants ?? []) {
    const { data: nv, error: vErr } = await db
      .from("product_variants")
      .insert({
        product_id: copy.id,
        label: v.label,
        sku: `${v.sku}${suffix}`,
        price: v.price,
        compare_at_price: v.compare_at_price,
        stock: v.stock,
        sort_order: v.sort_order,
      })
      .select("id")
      .single();
    if (vErr) return fail(friendly(vErr));
    idMap.set(v.id, nv.id);
  }
  if (tiers?.length) {
    await db.from("bulk_price_tiers").insert(
      tiers.map((t) => ({
        product_id: copy.id,
        variant_id: t.variant_id ? (idMap.get(t.variant_id) ?? null) : null,
        min_qty: t.min_qty,
        price: t.price,
      })),
    );
  }
  return { ok: true, data: { id: copy.id } };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const { data: product } = await db
    .from("products")
    .select("slug, category_id, product_images(storage_path)")
    .eq("id", id)
    .maybeSingle();
  if (!product) return fail("Product not found.");

  const { error } = await db.from("products").delete().eq("id", id);
  if (error)
    return fail(
      error.code === "23503"
        ? "This product is part of a kit. Remove it from the kit first."
        : friendly(error),
    );

  const paths = (product.product_images ?? []).map((i) => i.storage_path);
  if (paths.length) await db.storage.from(PRODUCT_IMAGES_BUCKET).remove(paths);

  // Old product URL → its category, so links and search results don't 404.
  const { data: cat } = await db
    .from("categories")
    .select("slug")
    .eq("id", product.category_id)
    .maybeSingle();
  if (cat) await addRedirect(db, `/product/${product.slug}`, `/instruments/${cat.slug}`);

  refreshPublicSite("catalog", "redirects");
  return { ok: true };
}
