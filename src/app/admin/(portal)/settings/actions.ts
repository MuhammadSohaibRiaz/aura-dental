"use server";

import { fail, requireAdmin, type ActionResult } from "@/lib/admin/auth";
import { refreshPublicSite } from "@/lib/admin/revalidate";

export async function saveSettings(input: {
  whatsappNumber: string;
  defaultPromoEnabled: boolean;
}): Promise<ActionResult> {
  const { supabase: db } = await requireAdmin();
  const digits = input.whatsappNumber.replace(/\D/g, "");
  if (digits && !/^60\d{8,10}$/.test(digits))
    return fail("Enter the WhatsApp number with country code, e.g. 60111186 0592 → 601111860592.");

  const rows = [
    { key: "whatsapp_number", value: digits, is_public: true },
    { key: "default_promo_enabled", value: input.defaultPromoEnabled, is_public: true },
  ];
  const { error } = await db.from("site_settings").upsert(rows, { onConflict: "key" });
  if (error) return fail(error.message);
  refreshPublicSite("settings");
  return { ok: true };
}
