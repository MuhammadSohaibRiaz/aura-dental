import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView, fallbackIntro } from "@/components/product/category-view";
import { getCatalog, getCategoryBySlug, getProductsInCategory } from "@/lib/catalog/queries";
import { toSummary } from "@/lib/catalog/summary";
import type { Category } from "@/lib/catalog/types";
import { redirectIfMoved } from "@/lib/catalog/redirects";
import { guidesForCategory } from "@/lib/guides/registry";
import { pageMetadata } from "@/lib/seo/metadata";

async function resolve(categorySlug: string, subSlug: string) {
  const [parent, sub] = await Promise.all([
    getCategoryBySlug(categorySlug),
    getCategoryBySlug(subSlug),
  ]);
  if (!parent || !sub || sub.parentId !== parent.id) return null;
  return { parent, sub };
}

/** At least one param is required; "_" renders the 404 when no subcategories exist yet. */
export async function generateStaticParams() {
  const { categories } = await getCatalog();
  const bySlug = new Map<string, Category>(categories.map((c) => [c.id, c]));
  const params = categories.flatMap((c) => {
    const parent = c.parentId ? bySlug.get(c.parentId) : undefined;
    return parent ? [{ category: parent.slug, sub: c.slug }] : [];
  });
  return params.length ? params : [{ category: "_", sub: "_" }];
}

export async function generateMetadata(
  props: PageProps<"/instruments/[category]/[sub]">,
): Promise<Metadata> {
  const { category, sub } = await props.params;
  const found = await resolve(category, sub);
  if (!found) return {};
  const count = (await getProductsInCategory(sub)).length;
  return pageMetadata({
    title: found.sub.metaTitle ?? `${found.sub.name} ${found.parent.name}`,
    description:
      found.sub.metaDescription ??
      `${found.sub.name} ${found.parent.name.toLowerCase()} from Aura9, with figure numbers and prices. Stock held in Malaysia; order easily on WhatsApp.`,
    path: `/instruments/${category}/${sub}`,
    noindex: count === 0,
  });
}

export default async function SubcategoryPage(props: PageProps<"/instruments/[category]/[sub]">) {
  const { category, sub } = await props.params;
  const found = await resolve(category, sub);
  if (!found) {
    await redirectIfMoved(`/instruments/${category}/${sub}`);
    notFound();
  }
  const products = await getProductsInCategory(sub);

  return (
    <CategoryView
      category={{
        ...found.sub,
        intro: found.sub.intro ?? fallbackIntro(found.sub.name, products.length),
      }}
      crumbs={[
        { name: "Home", href: "/" },
        { name: "Instruments", href: "/instruments" },
        { name: found.parent.name, href: `/instruments/${category}` },
        { name: found.sub.name },
      ]}
      subcategories={[]}
      products={products.map(toSummary)}
      siblings={[]}
      guides={guidesForCategory(category)}
    />
  );
}
