import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TrackViewItem } from "@/components/analytics/analytics";
import { ProductCard } from "@/components/product/product-card";
import { RelatedGuides } from "@/components/guides/related-guides";
import { guidesForProduct } from "@/lib/guides/registry";
import { ProductImageProvider } from "@/components/product/product-image-context";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchase } from "@/components/product/product-purchase";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { siteConfig } from "@/config/site";
import {
  getCatalog,
  getCategoryBySlug,
  getKitsContaining,
  getProductBySlug,
  getProductsBySlugs,
  getProductsInCategory,
  getRedirects,
} from "@/lib/catalog/queries";
import { categoryHref, kitHref, productHref, toSummary } from "@/lib/catalog/summary";
import { optionGroups } from "@/lib/catalog/options";
import { publicSku } from "@/lib/catalog/sku";
import { redirectIfMoved } from "@/lib/catalog/redirects";
import { JsonLd } from "@/components/seo/json-ld";
import { faqLd, productLd } from "@/lib/seo/jsonld";
import { fitDescription, pageMetadata } from "@/lib/seo/metadata";
import { formatSen } from "@/lib/utils/money";

/**
 * Prerender every published product, and every redirected product address so it
 * answers with a real HTTP redirect. At least one param is required ("_" renders the 404).
 */
export async function generateStaticParams() {
  const [{ products }, redirects] = await Promise.all([getCatalog(), getRedirects()]);
  const moved = redirects.flatMap((r) => r.from_path.match(/^\/product\/([^/]+)$/)?.[1] ?? []);
  const slugs = [...new Set([...products.map((p) => p.slug), ...moved])];
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "_" }];
}

export async function generateMetadata(props: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await getProductBySlug(slug);
  if (!p) return {};
  const { priceSen, fromPrice } = toSummary(p);
  const price = priceSen === null ? "" : ` ${fromPrice ? "From " : ""}${formatSen(priceSen)}.`;
  // Long texts lose whole sentences from the end, but only when the price would be cut off.
  let lead = p.shortDescription ?? p.name;
  while (`${lead}${price}`.length > 150 && /[.?!]\s/.test(lead)) {
    lead = lead.slice(0, lead.search(/[.?!]\s(?!.*[.?!]\s)/) + 1);
  }
  return pageMetadata({
    title: p.metaTitle ?? p.shortName,
    absoluteTitle: p.metaTitle ?? undefined,
    description:
      p.metaDescription ??
      fitDescription(
        `${lead}${price} Stock in Malaysia; order on WhatsApp.`,
        [
          "Delivery across Malaysia.",
          p.brandMark ? `${p.brandMark}-marked instrument.` : "",
          p.pattern ? `Pattern: ${p.pattern}.` : "",
          publicSku(p.sku) ? `Catalogue code ${p.sku}.` : "",
          "Clinic and bulk pricing on request.",
          "Bulk orders welcome.",
          p.brandMark ? `${p.brandMark} mark.` : "",
          p.brandMark ? "Made in Sialkot." : "",
        ].filter(Boolean),
      ),
    path: productHref(p.slug),
    image: p.primaryImage.isPlaceholder
      ? undefined
      : {
          url: p.primaryImage.src,
          width: p.primaryImage.width,
          height: p.primaryImage.height,
          alt: p.primaryImage.alt,
        },
  });
}

export default async function ProductPage(props: PageProps<"/product/[slug]">) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) {
    await redirectIfMoved(`/product/${slug}`);
    notFound();
  }

  const [category, kits, related, sameCategory] = await Promise.all([
    getCategoryBySlug(product.categorySlug),
    getKitsContaining(product.id),
    getProductsBySlugs(product.relatedSlugs),
    getProductsInCategory(product.categorySlug),
  ]);
  const alsoBought = (
    related.length > 0 ? related : sameCategory.filter((p) => p.id !== product.id)
  ).slice(0, 4);

  const sku = publicSku(product.sku);
  const variantImageIndex = Object.fromEntries(
    product.variants.flatMap((v) => {
      const i = product.images.findIndex((img) => img.src === v.image?.src);
      return i >= 0 ? [[v.id, i]] : [];
    }),
  );
  const specs: [string, string | null][] = [
    ["SKU / code", sku],
    ["Figure / pattern", product.pattern],
    ["Brand mark", product.brandMark],
    ["Category", category?.name ?? null],
    ["Material", product.material],
    ["Finish", product.finish],
    ["Size", product.size],
    ...optionGroups(product.variants, product.optionNames).map(
      ({ name, values }): [string, string] =>
        product.optionNames.length
          ? [name, values.join(values.some((v) => v.includes(",")) ? "; " : ", ")]
          : ["Options", values.join(", ")],
    ),
  ];

  return (
    <div className="container-site pt-6 pb-28 sm:pt-8 md:pb-12">
      <JsonLd
        data={[productLd(product, category, productHref(product.slug)), faqLd(product.faqs)]}
      />
      <TrackViewItem
        item={{
          id: product.id,
          sku: product.sku,
          name: product.name,
          priceSen: toSummary(product).priceSen,
          qty: 1,
        }}
      />
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Instruments", href: "/instruments" },
          ...(category ? [{ name: category.name, href: categoryHref(category.slug) }] : []),
          { name: product.shortName },
        ]}
      />

      <ProductImageProvider>
        <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-12">
          <ProductGallery
            images={product.images.length ? product.images : [product.primaryImage]}
          />

          <div>
            {product.pattern ? (
              <p className="text-sm font-semibold tracking-wide text-accent-700 uppercase">
                {product.pattern}
              </p>
            ) : null}
            <h1 className="mt-1 text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
              {product.name}
            </h1>
            {sku || product.brandMark ? (
              <p className="mt-2 text-sm text-steel-600">
                {[sku ? `SKU ${sku}` : null, product.brandMark ? `${product.brandMark} mark` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
            {product.shortDescription ? (
              <p className="mt-4 text-lg leading-relaxed text-steel-700">
                {product.shortDescription}
              </p>
            ) : null}

            <div className="mt-6">
              <ProductPurchase
                kind="product"
                id={product.id}
                sku={product.sku}
                name={product.name}
                href={productHref(product.slug)}
                priceSen={product.priceSen}
                compareAtPriceSen={product.compareAtPriceSen}
                stock={product.stock}
                variants={product.variants}
                optionNames={product.optionNames}
                variantImageIndex={variantImageIndex}
                bulkTiers={product.bulkTiers}
              />
            </div>

            <p className="mt-4 text-sm text-steel-600">
              Stock held in Malaysia. Clinic or bulk order?{" "}
              <Link href="/wholesale" className="font-semibold text-accent-700 hover:underline">
                Ask for wholesale pricing
              </Link>
              .
            </p>
          </div>
        </div>
      </ProductImageProvider>

      <div className="mt-14 grid gap-12 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          {product.description ? (
            <section aria-labelledby="desc">
              <h2 id="desc" className="text-xl font-bold">
                About this instrument
              </h2>
              <div className="mt-3 max-w-prose leading-relaxed text-steel-700">
                {product.description.split(/\n\s*\n/).map((para, i) => (
                  <p key={i} className={i ? "mt-3" : undefined}>
                    {para}
                  </p>
                ))}
              </div>
            </section>
          ) : null}

          {product.uses.length ? (
            <section aria-labelledby="uses">
              <h2 id="uses" className="text-xl font-bold">
                Typical uses
              </h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-6 text-steel-700">
                {product.uses.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {product.features.length ? (
            <section aria-labelledby="features">
              <h2 id="features" className="text-xl font-bold">
                Features
              </h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-6 text-steel-700">
                {product.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {product.careInstructions ? (
            <section aria-labelledby="care">
              <h2 id="care" className="text-xl font-bold">
                Care &amp; sterilisation
              </h2>
              <p className="mt-3 max-w-prose leading-relaxed text-steel-700">
                {product.careInstructions}
              </p>
            </section>
          ) : null}

          {product.faqs.length ? (
            <section aria-labelledby="faqs">
              <h2 id="faqs" className="text-xl font-bold">
                Questions
              </h2>
              <dl className="mt-3 divide-y divide-steel-200 border-y border-steel-200">
                {product.faqs.map((f) => (
                  <div key={f.question} className="py-4">
                    <dt className="font-semibold text-steel-900">{f.question}</dt>
                    <dd className="mt-1 text-steel-700">{f.answer}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>

        <aside aria-labelledby="specs">
          <h2 id="specs" className="text-xl font-bold">
            Specifications
          </h2>
          <table className="mt-3 w-full text-sm">
            <tbody className="divide-y divide-steel-200 border-y border-steel-200">
              {specs
                .filter((s): s is [string, string] => Boolean(s[1]))
                .map(([k, v]) => (
                  <tr key={k}>
                    <th
                      scope="row"
                      className="w-2/5 py-2.5 pr-3 text-left font-medium text-steel-600"
                    >
                      {k}
                    </th>
                    <td className="py-2.5 text-steel-900">{v}</td>
                  </tr>
                ))}
            </tbody>
          </table>

          {kits.length ? (
            <div className="mt-8 rounded-[var(--radius-card)] border border-accent-200 bg-accent-50 p-4">
              <h2 className="font-semibold text-accent-900">Complete the kit</h2>
              <p className="mt-1 text-sm text-steel-700">This instrument is part of:</p>
              <ul className="mt-2 space-y-1">
                {kits.map((k) => (
                  <li key={k.id}>
                    <Link
                      href={kitHref(k.slug)}
                      className="text-sm font-semibold text-accent-800 hover:underline"
                    >
                      {k.name} ({k.items.length} items)
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <RelatedGuides
            guides={guidesForProduct(product.slug, product.categorySlug)}
            className="mt-6"
            compact
          />
        </aside>
      </div>

      {alsoBought.length ? (
        <section aria-labelledby="related" className="mt-16">
          <h2 id="related" className="text-xl font-bold">
            Often bought with
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {alsoBought.map((p) => (
              <li key={p.id}>
                <ProductCard product={toSummary(p)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="mt-12 text-xs text-steel-600">
        {siteConfig.name} supplies instruments for use by dental professionals. Descriptions explain
        the instrument design; clinical technique is at the practitioner&apos;s discretion.
      </p>
    </div>
  );
}
