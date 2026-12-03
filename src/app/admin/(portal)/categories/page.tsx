import type { Metadata } from "next";
import Link from "next/link";
import { CategoryForm, type CategoryFormValues } from "@/components/admin/category-form";
import { AdminHeader, Badge, btnPrimary } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { listCategories, listProducts } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Categories" };

const empty: CategoryFormValues = {
  name: "",
  slug: "",
  parentId: "",
  intro: "",
  buyingGuide: "",
  faqs: [],
  metaTitle: "",
  metaDescription: "",
  sortOrder: "0",
  isPublished: true,
};

export default async function CategoriesPage(props: PageProps<"/admin/categories">) {
  const sp = await props.searchParams;
  const editId = typeof sp.edit === "string" ? sp.edit : "";
  const isNew = sp.new !== undefined;

  const { supabase } = await requireAdmin();
  const [categories, products] = await Promise.all([
    listCategories(supabase),
    listProducts(supabase),
  ]);
  const counts = new Map<string, number>();
  for (const p of products) counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
  const tops = categories.filter((c) => !c.parent_id);
  const editing = categories.find((c) => c.id === editId);

  const initial: CategoryFormValues | null = editing
    ? {
        id: editing.id,
        name: editing.name,
        slug: editing.slug,
        parentId: editing.parent_id ?? "",
        intro: editing.intro ?? "",
        buyingGuide: editing.buying_guide ?? "",
        faqs: Array.isArray(editing.faqs)
          ? (editing.faqs as { question?: string; answer?: string }[]).map((f) => ({
              question: f?.question ?? "",
              answer: f?.answer ?? "",
            }))
          : [],
        metaTitle: editing.meta_title ?? "",
        metaDescription: editing.meta_description ?? "",
        sortOrder: String(editing.sort_order),
        isPublished: editing.is_published,
      }
    : isNew
      ? empty
      : null;

  return (
    <>
      <AdminHeader
        title="Categories"
        description="Click a category to edit its name, URL, page text, FAQs and SEO."
        actions={
          <Link href="/admin/categories?new" className={btnPrimary}>
            New category
          </Link>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
        <ul className="divide-y divide-steel-100 self-start rounded-[var(--radius-card)] border border-steel-200 bg-white">
          {tops.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/categories?edit=${c.id}`}
                aria-current={c.id === editId ? "page" : undefined}
                className="flex items-center justify-between gap-2 px-3 py-2 text-sm hover:bg-steel-50 aria-[current=page]:bg-accent-50"
              >
                <span>{c.name}</span>
                <span className="flex shrink-0 gap-1">
                  {!c.is_published ? <Badge>Hidden</Badge> : null}
                  {c.intro ? null : <Badge tone="warn">No intro</Badge>}
                  <Badge tone="neutral">{counts.get(c.id) ?? 0}</Badge>
                </span>
              </Link>
              {categories
                .filter((s) => s.parent_id === c.id)
                .map((s) => (
                  <Link
                    key={s.id}
                    href={`/admin/categories?edit=${s.id}`}
                    aria-current={s.id === editId ? "page" : undefined}
                    className="block py-1.5 pr-3 pl-7 text-sm text-steel-700 hover:bg-steel-50 aria-[current=page]:bg-accent-50"
                  >
                    ↳ {s.name}
                  </Link>
                ))}
            </li>
          ))}
        </ul>
        <div>
          {initial ? (
            <CategoryForm
              key={initial.id ?? "new"}
              initial={initial}
              parents={tops.map((t) => ({ id: t.id, name: t.name }))}
            />
          ) : (
            <p className="rounded-[var(--radius-card)] border border-dashed border-steel-300 p-8 text-center text-steel-600">
              Choose a category to edit, or create a new one.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
