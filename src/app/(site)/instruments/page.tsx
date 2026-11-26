import type { Metadata } from "next";
import { CategoryTile } from "@/components/product/category-tile";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { siteConfig } from "@/config/site";
import { getCategoryProductCounts, getTopCategories } from "@/lib/catalog/queries";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "All Instrument Categories",
  description:
    "Browse every category of Aura9 stainless-steel dental instruments: forceps, elevators, curettes, pliers, trays and more, delivered across Malaysia.",
  path: "/instruments",
});

export default async function InstrumentsHubPage() {
  const [categories, counts] = await Promise.all([getTopCategories(), getCategoryProductCounts()]);

  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader
        title="Dental instruments by category"
        intro={
          <p>
            Hand instruments for extraction, surgery, periodontics, restorative work, orthodontics
            and the dental lab, all stamped with the {siteConfig.brandMark} mark. Pick a category to
            see figure numbers, patterns and prices, then order on WhatsApp.
          </p>
        }
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Instruments" }]} />
      </PageHeader>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {categories.map((c) => (
          <li key={c.slug}>
            <CategoryTile
              slug={c.slug}
              name={c.name}
              href={`/instruments/${c.slug}`}
              count={counts.get(c.slug) ?? 0}
            />
          </li>
        ))}
      </ul>

      <div className="mt-12 flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-steel-200 bg-steel-50 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Can&apos;t find a pattern?</h2>
          <p className="mt-1 text-steel-600">
            Our full catalogue has over a thousand patterns. Send us the figure number or a photo
            and we&apos;ll check it for you.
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
