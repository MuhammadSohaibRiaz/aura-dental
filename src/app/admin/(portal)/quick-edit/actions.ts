"use server";

import { z } from "zod";
import { fail, requireAdmin, type ActionResult } from "@/lib/admin/auth";
import { refreshPublicSite } from "@/lib/admin/revalidate";
import { money, stock, zodMessage } from "@/lib/admin/schemas";

const rowSchema = z
  .object({
    id: z.uuid(),
    price: money,
    compareAtPrice: money,
    stock,
    isPublished: z.boolean(),
  })
  .refine((r) => r.compareAtPrice === null || r.price === null || r.compareAtPrice > r.price, {
    path: ["compareAtPrice"],
    message: "Compare-at must be above the price",
  });

export async function bulkUpdateProducts(
  rows: z.input<typeof rowSchema>[],
): Promise<ActionResult<{ updated: number }>> {
  const { supabase: db } = await requireAdmin();
  const parsed = z.array(rowSchema).max(1000).safeParse(rows);
  if (!parsed.success) return fail(zodMessage(parsed.error));
  for (const r of parsed.data) {
    const { error } = await db
      .from("products")
      .update({
        price: r.price,
        compare_at_price: r.compareAtPrice,
        stock: r.stock,
        is_published: r.isPublished,
      })
      .eq("id", r.id);
    if (error) return fail(`${r.id.slice(0, 8)}: ${error.message}`);
  }
  if (parsed.data.length) refreshPublicSite("catalog");
  return { ok: true, data: { updated: parsed.data.length } };
}
