"use server";

import { z } from "zod";
import { fail, requireAdmin, type ActionResult } from "@/lib/admin/auth";
import { refreshPublicSite } from "@/lib/admin/revalidate";
import { zodMessage } from "@/lib/admin/schemas";

const dt = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : v),
  z.iso.datetime({ offset: true }).nullable(),
);

const promoSchema = z
  .object({
    id: z.uuid().optional(),
    name: z.string().trim().min(2, "Name is required").max(120),
    message: z.string().trim().min(3, "Message is required").max(160),
    href: z.preprocess(
      (v) => (v === "" ? null : v),
      z.string().regex(/^\//, "Link must start with / (a page on this site)").max(200).nullable(),
    ),
    linkLabel: z.preprocess((v) => (v === "" ? null : v), z.string().max(40).nullable()),
    startsAt: dt,
    endsAt: dt,
    isActive: z.boolean(),
  })
  .refine((p) => !p.startsAt || !p.endsAt || Date.parse(p.endsAt) > Date.parse(p.startsAt), {
    path: ["endsAt"],
    message: "End must be after start",
  });

export type PromoPayload = z.input<typeof promoSchema>;

export async function savePromotion(input: PromoPayload): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const parsed = promoSchema.safeParse(input);
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const p = parsed.data;
  const row = {
    name: p.name,
    message: p.message,
    href: p.href,
    link_label: p.linkLabel,
    starts_at: p.startsAt,
    ends_at: p.endsAt,
    is_active: p.isActive,
  };
  const { error } = p.id
    ? await db.from("promotions").update(row).eq("id", p.id)
    : await db.from("promotions").insert(row);
  if (error) return fail(error.message);
  refreshPublicSite("settings");
  return { ok: true };
}

export async function deletePromotion(id: string): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const { error } = await db.from("promotions").delete().eq("id", id);
  if (error) return fail(error.message);
  refreshPublicSite("settings");
  return { ok: true };
}
