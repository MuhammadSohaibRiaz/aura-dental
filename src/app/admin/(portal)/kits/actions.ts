"use server";

import { z } from "zod";
import { fail, requireAdmin, type ActionResult } from "@/lib/admin/auth";
import { refreshPublicSite } from "@/lib/admin/revalidate";
import { money, slug, stock, zodMessage } from "@/lib/admin/schemas";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/env";

const optText = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : typeof v === "string" ? v.trim() : v),
    z.string().max(max).nullable(),
  );

const kitSchema = z
  .object({
    id: z.uuid().optional(),
    name: z.string().trim().min(2, "Name is required").max(160),
    slug,
    sku: z.string().trim().min(1, "SKU is required").max(64),
    shortDescription: optText(300),
    description: optText(5000),
    price: money,
    compareAtPrice: money,
    stock,
    categoryId: z.uuid().nullable(),
    isFeatured: z.boolean(),
    isPublished: z.boolean(),
    sortOrder: z.coerce.number().int(),
    items: z
      .array(
        z.object({
          productId: z.uuid("Choose a product"),
          variantId: z.uuid().nullable(),
          qty: z.coerce.number().int().min(1).max(999),
        }),
      )
      .min(1, "Add at least one product")
      .max(100),
  })
  .refine((k) => k.compareAtPrice === null || k.price === null || k.compareAtPrice > k.price, {
    path: ["compareAtPrice"],
    message: "Compare-at must be above the price",
  })
  .refine(
    (k) => new Set(k.items.map((i) => `${i.productId}:${i.variantId}`)).size === k.items.length,
    { path: ["items"], message: "Each product/option can appear once (use the quantity)" },
  );

export type KitPayload = z.input<typeof kitSchema>;

export async function saveKit(input: KitPayload): Promise<ActionResult<{ id: string }>> {
  const { supabase: db } = await requireAdmin();
  const parsed = kitSchema.safeParse(input);
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const k = parsed.data;
  const row = {
    name: k.name,
    slug: k.slug,
    sku: k.sku,
    short_description: k.shortDescription,
    description: k.description,
    price: k.price,
    compare_at_price: k.compareAtPrice,
    stock: k.stock,
    category_id: k.categoryId,
    is_featured: k.isFeatured,
    is_published: k.isPublished,
    sort_order: k.sortOrder,
  };
  let id = k.id;
  if (id) {
    const { error } = await db.from("kits").update(row).eq("id", id);
    if (error) return fail(error.code === "23505" ? "Slug or SKU is already used." : error.message);
  } else {
    const { data, error } = await db.from("kits").insert(row).select("id").single();
    if (error) return fail(error.code === "23505" ? "Slug or SKU is already used." : error.message);
    id = data.id;
  }
  const { error: delErr } = await db.from("kit_items").delete().eq("kit_id", id);
  if (delErr) return fail(delErr.message);
  const { error: insErr } = await db.from("kit_items").insert(
    k.items.map((i, n) => ({
      kit_id: id,
      product_id: i.productId,
      variant_id: i.variantId,
      qty: i.qty,
      sort_order: (n + 1) * 10,
    })),
  );
  if (insErr) return fail(insErr.message);
  refreshPublicSite("catalog");
  return { ok: true, data: { id } };
}

export async function deleteKit(id: string): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const { data: imgs } = await db.from("kit_images").select("storage_path").eq("kit_id", id);
  const { error } = await db.from("kits").delete().eq("id", id);
  if (error) return fail(error.message);
  const paths = (imgs ?? []).map((i) => i.storage_path);
  if (paths.length) await db.storage.from(PRODUCT_IMAGES_BUCKET).remove(paths);
  refreshPublicSite("catalog");
  return { ok: true };
}
