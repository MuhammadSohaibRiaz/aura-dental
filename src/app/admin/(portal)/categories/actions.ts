"use server";

import { z } from "zod";
import { fail, requireAdmin, type ActionResult } from "@/lib/admin/auth";
import { refreshPublicSite } from "@/lib/admin/revalidate";
import { faq, slug, zodMessage } from "@/lib/admin/schemas";

const optText = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : typeof v === "string" ? v.trim() : v),
    z.string().max(max).nullable(),
  );

const categorySchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(2, "Name is required").max(80),
  slug,
  parentId: z.uuid().nullable(),
  intro: optText(4000),
  buyingGuide: optText(6000),
  faqs: z.array(faq).max(10),
  metaTitle: optText(70),
  metaDescription: optText(170),
  sortOrder: z.coerce.number().int(),
  isPublished: z.boolean(),
});

export type CategoryPayload = z.input<typeof categorySchema>;

type Row = { id: string; slug: string; parent_id: string | null };
const pathOf = (c: Row, all: Map<string, Row>) => {
  const parent = c.parent_id ? all.get(c.parent_id) : undefined;
  return parent ? `/instruments/${parent.slug}/${c.slug}` : `/instruments/${c.slug}`;
};

export async function saveCategory(p0: CategoryPayload): Promise<ActionResult<{ id: string }>> {
  const { supabase: db } = await requireAdmin();
  const parsed = categorySchema.safeParse(p0);
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const p = parsed.data;
  if (p.id && p.parentId === p.id) return fail("A category cannot be its own parent.");

  const { data: before } = await db.from("categories").select("id, slug, parent_id");
  const map = new Map((before ?? []).map((c) => [c.id, c as Row]));
  if (p.parentId && map.get(p.parentId)?.parent_id)
    return fail("Subcategories can only be one level deep.");
  if (p.id && p.parentId && (before ?? []).some((c) => c.parent_id === p.id))
    return fail("This category has subcategories, so it must stay top-level.");

  const row = {
    name: p.name,
    slug: p.slug,
    parent_id: p.parentId,
    intro: p.intro,
    buying_guide: p.buyingGuide,
    faqs: p.faqs,
    meta_title: p.metaTitle,
    meta_description: p.metaDescription,
    sort_order: p.sortOrder,
    is_published: p.isPublished,
  };

  let id = p.id;
  const oldPaths = new Map<string, string>(); // category id → old path
  if (id) {
    const me = map.get(id);
    if (!me) return fail("Category not found.");
    oldPaths.set(id, pathOf(me, map));
    for (const child of before ?? [])
      if (child.parent_id === id) oldPaths.set(child.id, pathOf(child, map));
    const { error } = await db.from("categories").update(row).eq("id", id);
    if (error)
      return fail(
        error.code === "23505" ? "Another category already uses this slug." : error.message,
      );
  } else {
    const { data, error } = await db.from("categories").insert(row).select("id").single();
    if (error)
      return fail(
        error.code === "23505" ? "Another category already uses this slug." : error.message,
      );
    id = data.id;
  }

  // 301s for the category and its subcategories when their URL changed.
  let redirected = false;
  if (oldPaths.size) {
    const { data: after } = await db.from("categories").select("id, slug, parent_id");
    const amap = new Map((after ?? []).map((c) => [c.id, c as Row]));
    for (const [cid, from] of oldPaths) {
      const c = amap.get(cid);
      if (!c) continue;
      const to = pathOf(c, amap);
      if (to !== from) {
        await db.from("redirects").delete().eq("from_path", to);
        await db
          .from("redirects")
          .upsert({ from_path: from, to_path: to }, { onConflict: "from_path" });
        redirected = true;
      }
    }
  }

  if (redirected) refreshPublicSite("catalog", "redirects");
  else refreshPublicSite("catalog");
  return { ok: true, data: { id } };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const { count } = await db
    .from("products")
    .select("id", { count: "exact", head: true })
    .or(`category_id.eq.${id},subcategory_id.eq.${id}`);
  if (count) return fail(`This category still has ${count} product(s). Move them first.`);
  const { error } = await db.from("categories").delete().eq("id", id);
  if (error)
    return fail(error.code === "23503" ? "Delete or move its subcategories first." : error.message);
  refreshPublicSite("catalog");
  return { ok: true };
}
