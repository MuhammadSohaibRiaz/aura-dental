"use server";

import { z } from "zod";
import { fail, requireAdmin, type ActionResult } from "@/lib/admin/auth";
import { refreshPublicSite } from "@/lib/admin/revalidate";
import { zodMessage } from "@/lib/admin/schemas";

const path = z
  .string()
  .trim()
  .regex(/^\/[^?#\s]*$/, "Paths start with / and have no spaces, ? or #")
  .max(300)
  .transform((p) => (p.length > 1 ? p.replace(/\/+$/, "") : p));

const schema = z
  .object({ from: path, to: path })
  .refine((r) => r.from !== r.to, { message: "From and To must differ" });

export async function addRedirect(input: { from: string; to: string }): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const { from, to } = parsed.data;
  const { error } = await db
    .from("redirects")
    .upsert({ from_path: from, to_path: to }, { onConflict: "from_path" });
  if (error) return fail(error.message);
  refreshPublicSite("redirects");
  return { ok: true };
}

export async function removeRedirect(id: string): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const { error } = await db.from("redirects").delete().eq("id", id);
  if (error) return fail(error.message);
  refreshPublicSite("redirects");
  return { ok: true };
}
