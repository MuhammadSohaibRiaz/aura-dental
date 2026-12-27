import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CategoryView, fallbackIntro } from "@/components/product/category-view";
import {
  getActiveCategories,
  getCategoryBySlug,
  getProductsInCategory,
  getSubcategories,
  getTopCategories,
} from "@/lib/catalog/queries";
import { categoryHref, SETS_CATEGORY, toSummary } from "@/lib/catalog/summary";
import { redirectIfMoved, redirectWhenEmpty } from "@/lib/catalog/redirects";
import { guidesForCategory } from "@/lib/guides/registry";
import { pageMetadata } from "@/lib/seo/metadata";

/** Next 16 + Cache Components requires at least one param; "_" renders the 404. */
export async function generateStaticParams() {
  const categories = await getTopCategories();
  return categories.length ? categories.map((c) => ({ category: c.slug })) : [{ category: "_" }];
}

export async function generateMetadata(
  props: PageProps<"/instruments/[category]">,
): Promise<Metadata> {
  const { category: slug } = await props.params;
  const category = await getCategoryBySlug(slug);
  if (!category || category.parentId) return {};
  const count = (await getProductsInCategory(slug)).length;
  return pageMetadata({
    title: category.metaTitle ?? category.name,
    absoluteTitle: category.metaTitle ?? undefined,
    description:
      category.metaDescription ??
      `${category.name} in stainless steel from Aura9, with prices. Stock held in Malaysia; order easily on WhatsApp for delivery across Malaysia.`,
    path: `/instruments/${slug}`,
    // Empty categories stay out of the index until they have products (no thin pages).
    noindex: count === 0,
  });
}

export default async function CategoryPage(props: PageProps<"/instruments/[category]">) {
  const { category: slug } = await props.params;
  const category = await getCategoryBySlug(slug);
  if (!category || category.parentId) {
    await redirectIfMoved(`/instruments/${slug}`);
    notFound();
  }

  const [products, subs, top] = await Promise.all([
    getProductsInCategory(slug),
    getSubcategories(category.id),
    getActiveCategories(),
  ]);
  await redirectWhenEmpty(products.length);
  // Sets are listed on /kits, so they never have two pages.
  if (slug === SETS_CATEGORY) redirect(categoryHref(slug));

  return (
    <CategoryView
      category={{
        ...category,
        intro: category.intro ?? fallbackIntro(category.name, products.length),
      }}
      crumbs={[
        { name: "Home", href: "/" },
        { name: "Instruments", href: "/instruments" },
        { name: category.name },
      ]}
      subcategories={subs.map((s) => ({ name: s.name, href: `/instruments/${slug}/${s.slug}` }))}
      products={products.map(toSummary)}
      siblings={top
        .filter((c) => c.slug !== slug)
        .map((c) => ({ name: c.name, href: categoryHref(c.slug) }))}
      guides={guidesForCategory(slug)}
    />
  );
}
