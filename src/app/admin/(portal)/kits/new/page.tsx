import type { Metadata } from "next";
import { KitEditor } from "@/components/admin/kit-editor";
import { AdminHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { emptyKitForm, kitEditorOptions } from "@/lib/admin/kit-form";

export const metadata: Metadata = { title: "New kit" };

export default async function NewKitPage() {
  const { supabase } = await requireAdmin();
  const opts = await kitEditorOptions(supabase);
  return (
    <>
      <AdminHeader title="New kit" back={{ href: "/admin/kits", label: "Kits" }} />
      <KitEditor initial={emptyKitForm} {...opts} />
    </>
  );
}
