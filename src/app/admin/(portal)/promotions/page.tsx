import type { Metadata } from "next";
import { PromotionForm, type PromoFormValues } from "@/components/admin/promotion-form";
import { AdminHeader, Card } from "@/components/admin/ui";
import { siteConfig } from "@/config/site";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Promotions" };

/** ISO → datetime-local in Malaysia time (UTC+8). */
const toLocal = (iso: string | null) =>
  iso ? new Date(Date.parse(iso) + 8 * 3600_000).toISOString().slice(0, 16) : "";

const empty: PromoFormValues = {
  name: "",
  message: "",
  href: "",
  linkLabel: "",
  startsAt: "",
  endsAt: "",
  isActive: true,
};

export default async function PromotionsPage() {
  const { supabase } = await requireAdmin();
  const { data: promos, error } = await supabase
    .from("promotions")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);

  return (
    <>
      <AdminHeader
        title="Promotions"
        description={
          <>
            The newest <strong>active</strong> promotion within its dates is shown in the promo bar
            at the top of every page. With none active, the default bar from site.ts is shown
            (&ldquo;{siteConfig.promoBar.message}&rdquo;), which can be switched off in Settings.
            Real offers only: no countdowns or invented urgency.
          </>
        }
      />
      <div className="space-y-4">
        <Card title="New promotion">
          <PromotionForm initial={empty} />
        </Card>
        {(promos ?? []).map((p) => (
          <PromotionForm
            key={`${p.id}-${p.updated_at}`}
            initial={{
              id: p.id,
              name: p.name,
              message: p.message,
              href: p.href ?? "",
              linkLabel: p.link_label ?? "",
              startsAt: toLocal(p.starts_at),
              endsAt: toLocal(p.ends_at),
              isActive: p.is_active,
            }}
          />
        ))}
      </div>
    </>
  );
}
