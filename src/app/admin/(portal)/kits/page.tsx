import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Badge, btnPrimary } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { formatSen, toSen } from "@/lib/utils/money";

export const metadata: Metadata = { title: "Kits" };

export default async function KitsAdminPage() {
  const { supabase } = await requireAdmin();
  const { data: kits, error } = await supabase
    .from("kits")
    .select("id, name, sku, price, is_published, is_featured, kit_items(id), kit_images(id)")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(error.message);

  return (
    <>
      <AdminHeader
        title="Kits"
        description="Sets built from individual products, with a bundle price."
        actions={
          <Link href="/admin/kits/new" className={btnPrimary}>
            New kit
          </Link>
        }
      />
      <ul className="divide-y divide-steel-100 rounded-[var(--radius-card)] border border-steel-200 bg-white">
        {(kits ?? []).map((k) => {
          const price = toSen(k.price);
          return (
            <li key={k.id}>
              <Link
                href={`/admin/kits/${k.id}`}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-steel-50"
              >
                <span>
                  <span className="font-semibold">{k.name}</span>
                  <span className="ml-2 text-xs text-steel-500">
                    {k.sku} · {k.kit_items.length} items
                  </span>
                </span>
                <span className="flex gap-1">
                  <Badge>{price === null ? "Quote" : formatSen(price)}</Badge>
                  {k.is_published ? <Badge tone="good">Live</Badge> : <Badge>Draft</Badge>}
                  {k.is_featured ? <Badge tone="accent">Featured</Badge> : null}
                  {k.kit_images.length ? null : <Badge tone="warn">Needs photo</Badge>}
                </span>
              </Link>
            </li>
          );
        })}
        {!kits?.length ? (
          <li className="px-4 py-8 text-center text-steel-600">No kits yet.</li>
        ) : null}
      </ul>
    </>
  );
}
