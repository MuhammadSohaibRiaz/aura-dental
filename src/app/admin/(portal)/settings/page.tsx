import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { AdminHeader, Card } from "@/components/admin/ui";
import { isFilled, siteConfig } from "@/config/site";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { supabase, user } = await requireAdmin();
  const { data } = await supabase.from("site_settings").select("key, value");
  const get = (k: string) => data?.find((r) => r.key === k)?.value;
  const wa = get("whatsapp_number");
  const promo = get("default_promo_enabled");

  const facts: [string, string][] = [
    ["Site name", siteConfig.name],
    ["Domain", siteConfig.domain],
    ["Phone shown", siteConfig.contact.phoneDisplay],
    ["Email", siteConfig.contact.email],
    ["Legal entity", siteConfig.legal.entityName],
    ["SSM no.", siteConfig.legal.registrationNo],
    ["MDA licence no.", siteConfig.legal.mdaLicenceNo],
    ["Catalogue PDF", siteConfig.catalogueFile],
  ];

  return (
    <>
      <AdminHeader title="Settings" description={`Signed in as ${user.email}`} />
      <div className="space-y-5">
        <SettingsForm
          initial={{
            whatsappNumber: typeof wa === "string" ? wa : "",
            defaultPromoEnabled: promo !== false,
          }}
          configNumber={siteConfig.contact.whatsappNumber}
        />
        <Card
          title="Brand & contact details"
          description="These live in src/config/site.ts and change with a code update (ask your developer). Empty values are hidden on the site."
        >
          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {facts.map(([k, val]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-steel-100 py-1">
                <dt className="text-steel-600">{k}</dt>
                <dd className={isFilled(val) ? "text-steel-900" : "text-steel-400"}>
                  {isFilled(val) ? val : "not set"}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  );
}
