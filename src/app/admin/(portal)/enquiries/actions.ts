"use server";

import { z } from "zod";
import { fail, requireAdmin, type ActionResult } from "@/lib/admin/auth";

const status = z.enum(["new", "contacted", "quoted", "won", "lost", "spam"]);

export async function setEnquiryStatus(id: string, value: string): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const s = status.safeParse(value);
  if (!s.success || !z.uuid().safeParse(id).success) return fail("Invalid status.");
  const { error } = await db.from("enquiries").update({ status: s.data }).eq("id", id);
  if (error) return fail(error.message);
  return { ok: true };
}

export async function deleteEnquiry(id: string): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  if (!z.uuid().safeParse(id).success) return fail("Invalid id.");
  const { error } = await db.from("enquiries").delete().eq("id", id);
  if (error) return fail(error.message);
  return { ok: true };
}
