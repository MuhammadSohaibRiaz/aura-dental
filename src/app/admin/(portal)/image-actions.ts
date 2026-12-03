"use server";

import { z } from "zod";
import { fail, requireAdmin, type ActionResult } from "@/lib/admin/auth";
import { refreshPublicSite } from "@/lib/admin/revalidate";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/env";

export type ImageOwner = "product" | "kit";

const table = (o: ImageOwner) => (o === "product" ? "product_images" : "kit_images");

const addSchema = z.object({
  owner: z.enum(["product", "kit"]),
  ownerId: z.uuid(),
  path: z.string().regex(/^(products|kits)\/[a-z0-9-]+\/[a-z0-9._-]+\.(webp|jpg|jpeg|png|avif)$/),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  alt: z.string().trim().min(3).max(200),
});

export type SavedImage = {
  id: string;
  storage_path: string;
  alt: string;
  width: number | null;
  height: number | null;
  sort_order: number;
};

export async function addImage(
  input: z.input<typeof addSchema>,
): Promise<ActionResult<SavedImage>> {
  const { supabase: db } = await requireAdmin();
  const p = addSchema.safeParse(input);
  if (!p.success) return fail("Invalid image details.");
  const { owner, ownerId, path, width, height, alt } = p.data;

  const cols = "id, storage_path, alt, width, height, sort_order";
  const base = { storage_path: path, alt, width, height };
  let result;
  if (owner === "product") {
    const { data: last } = await db
      .from("product_images")
      .select("sort_order")
      .eq("product_id", ownerId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    result = await db
      .from("product_images")
      .insert({ ...base, product_id: ownerId, sort_order: (last?.sort_order ?? 0) + 10 })
      .select(cols)
      .single();
  } else {
    const { data: last } = await db
      .from("kit_images")
      .select("sort_order")
      .eq("kit_id", ownerId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    result = await db
      .from("kit_images")
      .insert({ ...base, kit_id: ownerId, sort_order: (last?.sort_order ?? 0) + 10 })
      .select(cols)
      .single();
  }
  const { data, error } = result;
  if (error) return fail(error.message);
  refreshPublicSite("catalog");
  return { ok: true, data };
}

export async function updateImageAlt(
  owner: ImageOwner,
  id: string,
  alt: string,
): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const clean = alt.trim();
  if (clean.length < 3 || clean.length > 200) return fail("Alt text must be 3–200 characters.");
  const { error } = await db.from(table(owner)).update({ alt: clean }).eq("id", id);
  if (error) return fail(error.message);
  refreshPublicSite("catalog");
  return { ok: true };
}

export async function reorderImages(owner: ImageOwner, ids: string[]): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  if (!z.array(z.uuid()).max(50).safeParse(ids).success) return fail("Invalid order.");
  for (const [i, id] of ids.entries()) {
    const { error } = await db
      .from(table(owner))
      .update({ sort_order: (i + 1) * 10 })
      .eq("id", id);
    if (error) return fail(error.message);
  }
  refreshPublicSite("catalog");
  return { ok: true };
}

export async function deleteImage(owner: ImageOwner, id: string): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const { data: img } = await db
    .from(table(owner))
    .select("storage_path")
    .eq("id", id)
    .maybeSingle();
  if (!img) return fail("Image not found.");
  const { error } = await db.from(table(owner)).delete().eq("id", id);
  if (error) return fail(error.message);
  await db.storage.from(PRODUCT_IMAGES_BUCKET).remove([img.storage_path]);
  refreshPublicSite("catalog");
  return { ok: true };
}
