import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ImageManager } from "@/components/admin/image-manager";
import { ProductEditor } from "@/components/admin/product-editor";
import { AdminHeader, Badge, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { getProduct, listCategories } from "@/lib/admin/data";
import { toFormValues } from "@/lib/admin/product-form";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage(props: PageProps<"/admin/products/[id]">) {
  const { id } = await props.params;
  const saved = (await props.searchParams).saved;
  const { supabase } = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [product, categories] = await Promise.all([
    getProduct(supabase, id),
    listCategories(supabase),
  ]);
  if (!product) notFound();

  return (
    <>
      <AdminHeader
        title={product.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            SKU {product.sku}
            {product.is_published ? <Badge tone="good">Published</Badge> : <Badge>Draft</Badge>}
            {product.product_images?.length ? null : <Badge tone="warn">Needs photo</Badge>}
            {product.source_ref ? (
              <span className="text-xs text-steel-500">Source: {product.source_ref}</span>
            ) : null}
          </span>
        }
        back={{ href: "/admin/products", label: "Products" }}
      />
      <div className="space-y-5">
        {saved ? (
          <Notice tone="good">
            {saved === "live"
              ? "Saved. The live page is updated."
              : "Saved as a draft (not visible on the site until you tick Published)."}
          </Notice>
        ) : null}
        <ImageManager
          owner="product"
          ownerId={product.id}
          slug={product.slug}
          defaultAlt={product.name}
          initial={product.product_images ?? []}
        />
        <ProductEditor
          key={product.updated_at}
          initial={toFormValues(product)}
          savedSlug={product.slug}
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            parentId: c.parent_id,
            slug: c.slug,
          }))}
        />
      </div>
    </>
  );
}
