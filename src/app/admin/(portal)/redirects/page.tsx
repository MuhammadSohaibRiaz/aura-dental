import type { Metadata } from "next";
import { RedirectsManager } from "@/components/admin/redirects-manager";
import { AdminHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Redirects" };

export default async function RedirectsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("redirects")
    .select("id, from_path, to_path, created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  return (
    <>
      <AdminHeader
        title="Redirects"
        description="Permanent redirects (301/308) from old addresses to new ones, so links, ads and Google results keep working. Renaming a product or category, or deleting a product, adds one automatically. Chains (A → B → C) are collapsed to A → C."
      />
      <RedirectsManager rows={data ?? []} />
    </>
  );
}
