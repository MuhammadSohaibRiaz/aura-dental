import type { Metadata } from "next";
import { CategoryTile } from "@/components/product/category-tile";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { siteConfig } from "@/config/site";
import { getActiveCategories, getCatalog, getCategoryProductCounts } from "@/lib/catalog/queries";
import { categoryHref } from "@/lib/catalog/summary";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "All Instrument Categories",
  description:
    "Browse Aura9 dental instruments by category: examination sets, tweezers, probes, scissors, pliers and needle holders, with prices and delivery in Malaysia.",
  path: "/instruments",
});

export default async function InstrumentsHubPage() {
  const [categories, counts, { products }] = await Promise.all([
    getActiveCategories(),
    getCategoryProductCounts(),
    getCatalog(),
  ]);

  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader
        title="Dental instruments by category"
        intro={
          <p>
            Hand instruments for examination, restorative work, orthodontics and surgery, stamped
            with the {siteConfig.brandMark} mark. Pick a category to see products and prices, then
            order on WhatsApp.
          </p>
        }
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Instruments" }]} />
      </PageHeader>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {categories.map((c) => (
          <li key={c.slug}>
            <CategoryTile
              name={c.name}
              href={categoryHref(c.slug)}
              count={counts.get(c.slug) ?? 0}
              image={products.find((p) => p.categorySlug === c.slug && p.images[0])?.images[0]}
            />
          </li>
        ))}
      </ul>

      <div className="mt-12 flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-steel-200 bg-steel-50 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Can&apos;t find a pattern?</h2>
          <p className="mt-1 text-steel-600">
            Need another instrument? Send us its name, code or a photo on WhatsApp.
          </p>
        </div>
        <WhatsAppButton
          label="Ask on WhatsApp"
          message={`Hi ${siteConfig.name}, I'm looking for an instrument that isn't on the website:`}
        />
      </div>
    </div>
  );
}
