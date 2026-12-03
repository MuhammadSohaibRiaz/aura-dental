import type { Metadata } from "next";
import Link from "next/link";
import { PublishToggle } from "@/components/admin/publish-toggle";
import {
  AdminHeader,
  Badge,
  btnPrimary,
  btnSecondary,
  inputCls,
  Notice,
} from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { listCategories, listProducts, missingPrice, needsPhoto } from "@/lib/admin/data";
import { formatSen, toSen } from "@/lib/utils/money";

export const metadata: Metadata = { title: "Products" };

const STATUS = [
  ["", "All"],
  ["published", "Published"],
  ["draft", "Drafts"],
  ["needs-photo", "Needs photo"],
  ["no-price", "No price"],
  ["out", "Out of stock"],
] as const;

const PAGE = 50;

export default async function ProductsPage(props: PageProps<"/admin/products">) {
  const sp = await props.searchParams;
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : sp[k]) ?? "";
  const q = one("q").trim().toLowerCase();
  const category = one("category");
  const status = one("status");
  const page = Math.max(1, Number(one("page")) || 1);

  const { supabase } = await requireAdmin();
  const [products, categories] = await Promise.all([
    listProducts(supabase),
    listCategories(supabase),
  ]);
  const catName = new Map(categories.map((c) => [c.id, c.name]));

  const filtered = products.filter((p) => {
    if (q && !`${p.name} ${p.sku} ${p.pattern ?? ""} ${p.slug}`.toLowerCase().includes(q))
      return false;
    if (category && p.category_id !== category) return false;
    switch (status) {
      case "published":
        return p.is_published;
      case "draft":
        return !p.is_published;
      case "needs-photo":
        return needsPhoto(p);
      case "no-price":
        return missingPrice(p);
      case "out":
        return p.stock === "out";
      default:
        return true;
    }
  });
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice((page - 1) * PAGE, page * PAGE);
  const qs = (patch: Record<string, string>) => {
    const u = new URLSearchParams({ q, category, status, page: String(page), ...patch });
    for (const [k, v] of [...u]) if (!v || (k === "page" && v === "1")) u.delete(k);
    return `/admin/products${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <AdminHeader
        title="Products"
        description={`${products.length} products · ${products.filter((p) => p.is_published).length} published`}
        actions={
          <>
            <Link href="/admin/quick-edit" className={btnSecondary}>
              Prices &amp; stock
            </Link>
            <Link href="/admin/products/new" className={btnPrimary}>
              New product
            </Link>
          </>
        }
      />
      {one("deleted") ? (
        <div className="mb-4">
          <Notice tone="good">Product deleted.</Notice>
        </div>
      ) : null}

      <form className="mb-4 grid gap-2 sm:grid-cols-[2fr_1.5fr_1fr_auto]" action="/admin/products">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search name, SKU, figure no."
          className={inputCls}
          aria-label="Search products"
        />
        <select name="category" defaultValue={category} className={inputCls} aria-label="Category">
          <option value="">All categories</option>
          {categories
            .filter((c) => !c.parent_id)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
        </select>
        <select name="status" defaultValue={status} className={inputCls} aria-label="Status">
          {STATUS.map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
        <button type="submit" className={`${btnSecondary} mt-1`}>
          Filter
        </button>
      </form>

      <p className="mb-2 text-sm text-steel-600">{filtered.length} shown</p>
      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-steel-200 bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-steel-50 text-left text-xs text-steel-600">
            <tr>
              <th className="px-3 py-2 font-medium">Product</th>
              <th className="px-3 py-2 font-medium">Category</th>
              <th className="px-3 py-2 font-medium">Price</th>
              <th className="px-3 py-2 font-medium">Stock</th>
              <th className="px-3 py-2 font-medium">Flags</th>
              <th className="px-3 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-steel-100">
            {shown.map((p) => {
              const price = toSen(p.price);
              return (
                <tr key={p.id} className="align-top hover:bg-steel-50">
                  <td className="px-3 py-2">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="font-semibold text-steel-900 hover:text-accent-700 hover:underline"
                    >
                      {p.name}
                    </Link>
                    <div className="text-xs text-steel-500">
                      {p.sku}
                      {p.pattern ? ` · ${p.pattern}` : ""}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-steel-700">{catName.get(p.category_id) ?? "—"}</td>
                  <td className="px-3 py-2">
                    {price === null ? (
                      <span className="text-steel-500">Quote</span>
                    ) : (
                      formatSen(price)
                    )}
                  </td>
                  <td className="px-3 py-2">{p.stock.replace("_", " ")}</td>
                  <td className="space-x-1 px-3 py-2">
                    {needsPhoto(p) ? <Badge tone="warn">Needs photo</Badge> : null}
                    {missingPrice(p) ? <Badge>No price</Badge> : null}
                    {p.is_featured ? <Badge tone="accent">Featured</Badge> : null}
                  </td>
                  <td className="px-3 py-2">
                    <PublishToggle id={p.id} published={p.is_published} />
                  </td>
                </tr>
              );
            })}
            {shown.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-steel-600">
                  No products match.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {pages > 1 ? (
        <nav aria-label="Pages" className="mt-4 flex items-center justify-center gap-3 text-sm">
          {page > 1 ? (
            <Link href={qs({ page: String(page - 1) })} className={btnSecondary}>
              Previous
            </Link>
          ) : null}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={qs({ page: String(page + 1) })} className={btnSecondary}>
              Next
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
