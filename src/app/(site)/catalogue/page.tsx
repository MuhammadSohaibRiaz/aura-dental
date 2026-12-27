import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { isFilled, siteConfig } from "@/config/site";
import { getCatalog } from "@/lib/catalog/queries";
import { toSummary } from "@/lib/catalog/summary";
import { pageMetadata } from "@/lib/seo/metadata";

const hasFile = isFilled(siteConfig.catalogueFile);

export const metadata: Metadata = pageMetadata({
  title: "Dental Instruments Catalogue & Prices",
  description:
    "See Aura9 dental instruments with prices in ringgit, in stock in Malaysia, and download the full PDF catalogue with codes. Free, no sign-up needed.",
  path: "/catalogue",
});

export default async function CataloguePage() {
  const { products } = await getCatalog();

  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader
        title="Catalogue"
        intro={
          <p>
            Our instruments with prices, in stock in Malaysia. The full {siteConfig.brandMark} PDF
            catalogue is further down this page.
          </p>
        }
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Catalogue" }]} />
      </PageHeader>

      {products.length ? (
        <section aria-labelledby="products-heading" className="mt-8">
          <h2 id="products-heading" className="text-2xl font-bold tracking-tight">
            Instruments and prices
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {products.map((p, i) => (
              <li key={p.id}>
                <ProductCard product={toSummary(p)} preload={i < 2} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <h2 className="mt-14 text-2xl font-bold tracking-tight">PDF catalogue</h2>
      <p className="mt-3 max-w-2xl text-steel-600">
        The {siteConfig.brandMark} catalogue lists instruments by category with catalogue codes and
        figure numbers. It is free to download, with no sign-up.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {hasFile ? (
          <a
            href={siteConfig.catalogueFile}
            download
            className="inline-flex h-12 items-center rounded-full bg-accent-700 px-6 font-semibold text-white hover:bg-accent-800"
          >
            Download PDF
            {isFilled(siteConfig.catalogueFileSize) ? ` (${siteConfig.catalogueFileSize})` : ""}
          </a>
        ) : (
          <p className="w-full text-steel-600">
            The new edition of the catalogue is being prepared. Ask us on WhatsApp and we&apos;ll
            send you the latest version.
          </p>
        )}
        <WhatsAppButton
          size="lg"
          label="Get it on WhatsApp"
          message={`Hi ${siteConfig.name}, please send me your PDF catalogue.`}
        />
      </div>

      <p className="mt-10 text-steel-600">
        Prefer to browse online?{" "}
        <Link href="/instruments" className="font-semibold text-accent-700 hover:underline">
          See all instrument categories
        </Link>
        .
      </p>
    </div>
  );
}
