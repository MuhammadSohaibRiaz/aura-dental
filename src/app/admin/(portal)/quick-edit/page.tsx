import type { Metadata } from "next";
import { QuickEditTable } from "@/components/admin/quick-edit-table";
import { AdminHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { listCategories, listProducts } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Prices & stock" };

export default async function QuickEditPage() {
  const { supabase } = await requireAdmin();
  const [products, categories] = await Promise.all([
    listProducts(supabase),
    listCategories(supabase),
  ]);
  const catName = new Map(categories.map((c) => [c.id, c.name]));
  const rows = [...products]
    .sort(
      (a, b) =>
        (catName.get(a.category_id) ?? "").localeCompare(catName.get(b.category_id) ?? "") ||
        a.name.localeCompare(b.name),
    )
    .map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      category: catName.get(p.category_id) ?? "",
      price: p.price === null ? "" : String(p.price),
      compareAtPrice: p.compare_at_price === null ? "" : String(p.compare_at_price),
      stock: p.stock,
      isPublished: p.is_published,
    }));
  return (
    <>
      <AdminHeader
        title="Prices & stock"
        description="Edit many products at once. Changed rows are highlighted; nothing is saved until you press Save. Leave the price empty for “Request quote”."
      />
      <QuickEditTable rows={rows} />
    </>
  );
}
