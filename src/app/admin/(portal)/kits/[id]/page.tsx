import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ImageManager } from "@/components/admin/image-manager";
import { KitEditor } from "@/components/admin/kit-editor";
import { AdminHeader, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { kitEditorOptions } from "@/lib/admin/kit-form";

export const metadata: Metadata = { title: "Edit kit" };

const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));

export default async function EditKitPage(props: PageProps<"/admin/kits/[id]">) {
  const { id } = await props.params;
  const saved = (await props.searchParams).saved;
  const { supabase } = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [{ data: kit }, opts] = await Promise.all([
    supabase.from("kits").select("*, kit_items(*), kit_images(*)").eq("id", id).maybeSingle(),
    kitEditorOptions(supabase),
  ]);
  if (!kit) notFound();

  return (
    <>
      <AdminHeader
        title={kit.name}
        description={`SKU ${kit.sku}`}
        back={{ href: "/admin/kits", label: "Kits" }}
      />
      <div className="space-y-5">
        {saved ? <Notice tone="good">Saved. The site is updated.</Notice> : null}
        <ImageManager
          owner="kit"
          ownerId={kit.id}
          slug={kit.slug}
          defaultAlt={kit.name}
          initial={kit.kit_images ?? []}
        />
        <KitEditor
          key={kit.updated_at}
          {...opts}
          initial={{
            id: kit.id,
            name: kit.name,
            slug: kit.slug,
            sku: kit.sku,
            shortDescription: s(kit.short_description),
            description: s(kit.description),
            price: s(kit.price),
            compareAtPrice: s(kit.compare_at_price),
            stock: kit.stock,
            categoryId: s(kit.category_id),
            isFeatured: kit.is_featured,
            isPublished: kit.is_published,
            sortOrder: s(kit.sort_order),
            items: [...(kit.kit_items ?? [])]
              .sort((a, b) => a.sort_order - b.sort_order)
              .map((i) => ({ productId: i.product_id, variantId: s(i.variant_id), qty: s(i.qty) })),
          }}
        />
      </div>
    </>
  );
}
