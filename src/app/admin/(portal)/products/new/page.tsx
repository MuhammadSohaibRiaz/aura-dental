import type { Metadata } from "next";
import { ProductEditor } from "@/components/admin/product-editor";
import { AdminHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { listCategories } from "@/lib/admin/data";
import { emptyProductForm } from "@/lib/admin/product-form";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage() {
  const { supabase } = await requireAdmin();
  const categories = await listCategories(supabase);
  return (
    <>
      <AdminHeader
        title="New product"
        description="Saved as a draft until you tick Published. Photos can be added after the first save."
        back={{ href: "/admin/products", label: "Products" }}
      />
      <ProductEditor
        initial={emptyProductForm}
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          parentId: c.parent_id,
          slug: c.slug,
        }))}
      />
    </>
  );
}
