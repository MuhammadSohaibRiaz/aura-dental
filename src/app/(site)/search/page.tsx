import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults, type SearchDoc } from "@/components/search/search-results";
import { getCatalog } from "@/lib/catalog/queries";
import { kitToSummary, toSummary } from "@/lib/catalog/summary";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Search",
  description: "Search Aura9 dental instruments by name, figure number or catalogue code.",
  path: "/search",
  noindex: true,
});

/**
 * The search index is built on the server from the cached catalogue and
 * embedded in this (noindex) page, so the browser never queries Supabase.
 */
export default async function SearchPage() {
  const { products, kits, categories } = await getCatalog();
  const catName = new Map(categories.map((c) => [c.slug, c.name]));
  const docs: SearchDoc[] = [
    ...products.map((p) => ({ ...toSummary(p), categoryName: catName.get(p.categorySlug) ?? "" })),
    ...kits.map((k) => ({
      ...kitToSummary(k),
      categoryName: k.categorySlug ? (catName.get(k.categorySlug) ?? "") : "",
    })),
  ];

  return (
    <div className="container-site py-8 sm:py-10">
      <h1 className="text-3xl font-bold tracking-tight">Search instruments</h1>
      <div className="mt-6">
        <Suspense fallback={<p className="text-steel-600">Loading search…</p>}>
          <SearchResults docs={docs} />
        </Suspense>
      </div>
    </div>
  );
}
