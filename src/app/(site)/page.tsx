import type { Metadata } from "next";
import Link from "next/link";
import { CategoryTile } from "@/components/product/category-tile";
import { ProductCard } from "@/components/product/product-card";
import { ChevronRightIcon } from "@/components/ui/icons";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { isFilled, siteConfig } from "@/config/site";
import {
  getActiveCategories,
  getCatalog,
  getCategoryProductCounts,
  getDeals,
} from "@/lib/catalog/queries";
import { categoryHref, kitHref, isSet, kitToSummary, toSummary } from "@/lib/catalog/summary";
import { JsonLd } from "@/components/seo/json-ld";
import { formatGuideDate, GUIDES, guideHref } from "@/lib/guides/registry";
import { websiteLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Dental Instruments Malaysia",
  absoluteTitle: `Dental Instruments Malaysia | ${siteConfig.name}`,
  description:
    "Stainless-steel dental, surgical and orthodontic hand instruments for clinics, labs and students in Malaysia. See prices and order easily on WhatsApp.",
  path: "/",
});

const WHY = [
  {
    title: "Stock held in Malaysia",
    text: "Orders are packed and dispatched by our partner in Malaysia, not shipped from overseas.",
  },
  {
    title: "Order on WhatsApp",
    text: "Send your list, get a reply from a person, and confirm delivery details in one chat.",
  },
  {
    title: "Made in Sialkot, Pakistan",
    text: "Our instruments come from a city with a long history of making surgical and dental hand instruments.",
  },
  {
    title: "Clinic & bulk pricing",
    text: "Ordering for a clinic, group or class? Ask for tiered pricing on larger quantities.",
  },
];

function SectionHeader({
  id,
  title,
  href,
  linkLabel,
}: {
  id: string;
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 id={id} className="text-2xl font-bold tracking-tight">
        {title}
      </h2>
      {href ? (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-accent-700 hover:underline"
        >
          {linkLabel} <ChevronRightIcon className="size-4" />
        </Link>
      ) : null}
    </div>
  );
}

export default async function HomePage() {
  const [{ products, kits }, categories, counts, deals] = await Promise.all([
    getCatalog(),
    getActiveCategories(),
    getCategoryProductCounts(),
    getDeals(),
  ]);
  const tiles = categories.slice(0, 15);
  const featured = products.filter((p) => p.isFeatured).slice(0, 12);
  // New products get the highest sort order.
  const newest = products.filter((p) => !p.isFeatured && !isSet(p)).slice(-8);
  const sets = products.filter(isSet).slice(0, 8);
  const featuredKits = kits.filter((k) => k.isFeatured).slice(0, 3);
  const dealItems = [...deals.kits.map(kitToSummary), ...deals.products.map(toSummary)].slice(0, 4);

  return (
    <>
      <JsonLd data={websiteLd()} />
      <section className="border-b border-steel-100 bg-gradient-to-b from-steel-50 to-white">
        <div className="container-site py-12 sm:py-20 lg:py-24">
          <p className="text-sm font-semibold tracking-wide text-accent-700 uppercase">
            For clinics, labs &amp; dental students
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
            {siteConfig.tagline}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-steel-600">
            Stainless-steel dental, surgical, orthodontic and laboratory hand instruments. Browse
            prices online, then order on WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/instruments"
              className="inline-flex h-12 items-center rounded-full bg-accent-700 px-6 font-semibold text-white hover:bg-accent-800"
            >
              Browse instruments
            </Link>
            <WhatsAppButton
              size="lg"
              label="Order on WhatsApp"
              message={`Hi ${siteConfig.name}, I'd like to ask about your dental instruments.`}
            />
            {isFilled(siteConfig.catalogueFile) ? (
              <a
                href={siteConfig.catalogueFile}
                download
                className="inline-flex h-12 items-center gap-2 rounded-full border border-steel-300 bg-white px-6 font-semibold text-steel-800 hover:border-accent-700 hover:text-accent-800"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14" />
                </svg>
                Download catalogue
                {isFilled(siteConfig.catalogueFileSize) ? (
                  <span className="text-sm font-normal text-steel-500">
                    ({siteConfig.catalogueFileSize})
                  </span>
                ) : null}
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="container-site py-12 sm:py-14">
        <SectionHeader
          id="categories-heading"
          title="Shop by category"
          href="/instruments"
          linkLabel="All categories"
        />
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {tiles.map((c) => (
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
      </section>

      {featured.length ? (
        <section aria-labelledby="featured-heading" className="container-site py-12 sm:py-14">
          <SectionHeader
            id="featured-heading"
            title="Popular instruments"
            href="/instruments"
            linkLabel="Browse all"
          />
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {featured.map((p) => (
              <li key={p.id}>
                <ProductCard product={toSummary(p)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {newest.length ? (
        <section aria-labelledby="new-heading" className="container-site pb-12 sm:pb-14">
          <SectionHeader
            id="new-heading"
            title="New instruments"
            href="/catalogue"
            linkLabel="All products"
          />
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {newest.map((p) => (
              <li key={p.id}>
                <ProductCard product={toSummary(p)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {sets.length + featuredKits.length ? (
        <section aria-labelledby="kits-heading" className="bg-steel-50 py-12 sm:py-14">
          <div className="container-site">
            <SectionHeader
              id="kits-heading"
              title="Sets & kits"
              href="/kits"
              linkLabel="All sets"
            />
            {sets.length ? (
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {sets.map((p) => (
                  <li key={p.id}>
                    <ProductCard product={toSummary(p)} />
                  </li>
                ))}
              </ul>
            ) : null}
            {featuredKits.length ? (
              <ul className="mt-6 grid gap-4 md:grid-cols-3">
                {featuredKits.map((k) => (
                  <li key={k.id}>
                    <Link
                      href={kitHref(k.slug)}
                      className="flex h-full flex-col rounded-[var(--radius-card)] border border-steel-200 bg-white p-5 shadow-[var(--shadow-card)] hover:border-accent-600"
                    >
                      <span className="text-lg font-semibold text-steel-900">{k.name}</span>
                      <span className="mt-1 text-sm text-steel-600">
                        {k.items.length} instruments
                      </span>
                      {k.shortDescription ? (
                        <span className="mt-3 text-sm leading-relaxed text-steel-700">
                          {k.shortDescription}
                        </span>
                      ) : null}
                      <span className="mt-auto pt-4 text-sm font-semibold text-accent-700">
                        View kit →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}

      {dealItems.length ? (
        <section aria-labelledby="deals-heading" className="container-site py-12 sm:py-14">
          <SectionHeader
            id="deals-heading"
            title="Current deals"
            href="/deals"
            linkLabel="All deals"
          />
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {dealItems.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {GUIDES.length ? (
        <section aria-labelledby="guides-heading" className="container-site py-12 sm:py-14">
          <SectionHeader
            id="guides-heading"
            title="Buying guides"
            href="/guides"
            linkLabel="All guides"
          />
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...GUIDES]
              .sort((a, b) => (a.updated < b.updated ? 1 : -1))
              .slice(0, 3)
              .map((g) => (
                <li
                  key={g.slug}
                  className="relative rounded-[var(--radius-card)] border border-steel-200 p-5 transition-colors hover:border-accent-600"
                >
                  <h3 className="leading-snug font-semibold text-steel-900">
                    <Link
                      href={guideHref(g.slug)}
                      prefetch={false}
                      className="after:absolute after:inset-0"
                    >
                      {g.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-steel-600">
                    <time dateTime={g.updated}>{formatGuideDate(g.updated)}</time> ·{" "}
                    {g.readingMinutes} min read
                  </p>
                </li>
              ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="why-heading" className="container-site py-12 sm:py-14">
        <h2 id="why-heading" className="text-2xl font-bold tracking-tight">
          Why clinics order from us
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w) => (
            <li key={w.title} className="rounded-[var(--radius-card)] border border-steel-200 p-5">
              <h3 className="font-semibold text-steel-900">{w.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-steel-600">{w.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cta-heading" className="container-site pb-4">
        <div className="grid gap-6 rounded-[var(--radius-card)] bg-accent-800 p-6 text-white sm:p-10 md:grid-cols-2 md:items-center">
          <div>
            <h2 id="cta-heading" className="text-2xl font-bold text-white">
              Ordering for a clinic or a class?
            </h2>
            <p className="mt-2 leading-relaxed text-accent-100">
              Send us your instrument list on WhatsApp and we&apos;ll reply with availability,
              pricing for your quantities and delivery to your area.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <WhatsAppButton
              size="lg"
              label="Send your list"
              message={`Hi ${siteConfig.name}, I'd like a quote for the following instruments:`}
            />
            <Link
              href={isFilled(siteConfig.catalogueFile) ? "/catalogue" : "/wholesale"}
              className="inline-flex h-12 items-center rounded-full border border-white/40 px-6 font-semibold text-white hover:bg-white/10"
            >
              {isFilled(siteConfig.catalogueFile) ? "Download the catalogue" : "Wholesale orders"}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
