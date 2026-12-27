import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { siteConfig } from "@/config/site";
import { getDeals } from "@/lib/catalog/queries";
import { redirectWhenEmpty } from "@/lib/catalog/redirects";
import { kitToSummary, toSummary } from "@/lib/catalog/summary";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { products, kits } = await getDeals();
  return pageMetadata({
    title: "Dental Instrument Deals",
    description:
      "Current offers on Aura9 stainless-steel dental instruments and kits, with real prices in ringgit. Stock held in Malaysia; order your deal on WhatsApp.",
    path: "/deals",
    // An empty deals page is not worth indexing.
    noindex: products.length + kits.length === 0,
  });
}

export default async function DealsPage() {
  const { products, kits } = await getDeals();
  const items = [...kits.map(kitToSummary), ...products.map(toSummary)];
  await redirectWhenEmpty(items.length);

  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader
        title="Deals"
        intro={
          <p>
            Instruments and kits currently offered below their usual price. Discounts are shown
            against the regular price, with no countdown timers.
          </p>
        }
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Deals" }]} />
      </PageHeader>

      {items.length === 0 ? (
        <div className="mt-10 rounded-[var(--radius-card)] border border-dashed border-steel-300 bg-steel-50 p-8">
          <p className="font-semibold text-steel-900">There are no deals running right now.</p>
          <p className="mt-2 text-steel-600">
            Clinics and dental schools ordering in quantity can ask for{" "}
            <Link href="/wholesale" className="font-semibold text-accent-700 underline">
              bulk pricing
            </Link>{" "}
            at any time.
          </p>
          <WhatsAppButton
            className="mt-5"
            label="Ask about offers"
            message={`Hi ${siteConfig.name}, do you have any current offers?`}
          />
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {items.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
