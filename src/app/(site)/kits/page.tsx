import type { Metadata } from "next";
import Link from "next/link";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { Price } from "@/components/product/price";
import { ProductCard } from "@/components/product/product-card";
import { ProductImage } from "@/components/product/product-image";
import { StockBadge } from "@/components/product/stock-badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { siteConfig } from "@/config/site";
import { formatLine } from "@/lib/cart/whatsapp";
import { getCatalog } from "@/lib/catalog/queries";
import { productHref, SETS_CATEGORY, toSummary } from "@/lib/catalog/summary";
import { JsonLd } from "@/components/seo/json-ld";
import { itemListLd, kitLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatSen } from "@/lib/utils/money";

export const metadata: Metadata = pageMetadata({
  title: "Dental Instrument Sets & Kits",
  description:
    "Aura9 dental instrument sets sold at one price, such as examination sets in small, medium and large. Stock held in Malaysia; order your set on WhatsApp.",
  path: "/kits",
});

export default async function KitsPage() {
  const { kits, products } = await getCatalog();
  const sets = products.filter((p) => p.categorySlug === SETS_CATEGORY);
  const byId = new Map(products.map((p) => [p.id, p]));

  return (
    <div className="container-site py-8 sm:py-10">
      <JsonLd
        data={[
          kits.length + sets.length
            ? itemListLd("Sets & kits", [
                ...sets.map((p) => ({ name: p.name, href: productHref(p.slug) })),
                ...kits.map((k) => ({ name: k.name, href: `/kits#${k.slug}` })),
              ])
            : null,
          ...kits.map((k) => kitLd(k, `/kits#${k.slug}`)),
        ]}
      />
      <PageHeader
        title="Sets & kits"
        intro={
          <p>
            {siteConfig.brandMark} instruments packed together and sold as a set. Choose your size
            and order on WhatsApp. If you need a different combination, send us your list.
          </p>
        }
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Sets & kits" }]} />
      </PageHeader>

      {sets.length ? (
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {sets.map((p, i) => (
            <li key={p.id}>
              <ProductCard product={toSummary(p)} preload={i === 0} />
            </li>
          ))}
        </ul>
      ) : null}

      {kits.length + sets.length === 0 ? (
        <p className="mt-10 text-steel-600">
          Kits are being prepared. Ask us on WhatsApp for a set.
        </p>
      ) : kits.length ? (
        <ul className="mt-10 space-y-8">
          {kits.map((kit, index) => {
            const items = kit.items.flatMap((i) => {
              const p = byId.get(i.productId);
              if (!p) return [];
              const v = i.variantId ? p.variants.find((x) => x.id === i.variantId) : undefined;
              return [{ ...i, product: p, variant: v, unit: v?.priceSen ?? p.priceSen }];
            });
            const valueSen = items.every((i) => i.unit !== null)
              ? items.reduce((sum, i) => sum + (i.unit ?? 0) * i.qty, 0)
              : null;
            const message = [
              `Hi ${siteConfig.name}, I'd like to order the ${kit.name} (${kit.sku}):`,
              ...items.map((i) =>
                formatLine({
                  name: i.product.name,
                  sku: i.variant?.sku ?? i.product.sku,
                  variant: i.variant?.label,
                  qty: i.qty,
                  unitPriceSen: null,
                }).replace(/ = price on request$/, ""),
              ),
              "",
              "Please confirm the kit price and delivery to my area.",
            ].join("\n");

            return (
              <li
                key={kit.id}
                id={kit.slug}
                className="scroll-mt-28 rounded-[var(--radius-card)] border border-steel-200 bg-white p-4 shadow-[var(--shadow-card)] sm:p-6"
              >
                <article className="grid gap-6 md:grid-cols-[minmax(0,280px)_1fr]">
                  <div className="overflow-hidden rounded-lg bg-steel-50">
                    <ProductImage
                      image={kit.primaryImage}
                      preload={index === 0}
                      sizes="(min-width: 768px) 280px, 100vw"
                    />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">{kit.name}</h2>
                    <p className="mt-1 text-sm text-steel-600">
                      SKU {kit.sku} · {items.length} items
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <Price
                        priceSen={kit.priceSen}
                        compareAtPriceSen={kit.compareAtPriceSen}
                        size="lg"
                      />
                      <StockBadge stock={kit.stock} />
                    </div>
                    {valueSen !== null && kit.priceSen !== null && valueSen > kit.priceSen ? (
                      <p className="mt-1 text-sm text-steel-600">
                        Items bought separately: {formatSen(valueSen)}
                      </p>
                    ) : null}
                    {kit.description ? (
                      <p className="mt-4 max-w-prose leading-relaxed text-steel-700">
                        {kit.description}
                      </p>
                    ) : null}

                    <h3 className="mt-5 text-sm font-semibold text-steel-900">
                      What&apos;s in the kit
                    </h3>
                    <ul className="mt-2 divide-y divide-steel-100 rounded-lg border border-steel-200">
                      {items.map((i) => (
                        <li
                          key={`${i.productId}-${i.variantId}`}
                          className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                        >
                          <Link
                            href={productHref(i.product.slug)}
                            className="text-steel-800 hover:text-accent-700 hover:underline"
                          >
                            {i.product.shortName}
                            {i.variant ? `, ${i.variant.label}` : ""}
                          </Link>
                          <span className="shrink-0 text-steel-600">× {i.qty}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                      <WhatsAppButton size="lg" label="Order kit on WhatsApp" message={message} />
                      <AddToCartButton
                        line={{ kind: "kit", id: kit.id, sku: kit.sku }}
                        trackItem={{
                          id: kit.id,
                          sku: kit.sku,
                          name: kit.name,
                          priceSen: kit.priceSen,
                        }}
                        disabled={kit.stock === "out"}
                        className="h-12 px-6"
                      />
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
