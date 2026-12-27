import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/product-card";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Panel, Prose } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { siteConfig } from "@/config/site";
import { getActiveCategories, getProductsBySlugs } from "@/lib/catalog/queries";
import { categoryHref, toSummary } from "@/lib/catalog/summary";
import { formatGuideDate, getGuide, GUIDE_LOADERS, GUIDES, guideHref } from "@/lib/guides/registry";
import { articleLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return GUIDES.length ? GUIDES.map((g) => ({ slug: g.slug })) : [{ slug: "_" }];
}

export async function generateMetadata(props: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const guide = getGuide(slug);
  if (!guide) return {};
  const meta = pageMetadata({
    title: guide.seoTitle,
    description: guide.description,
    path: guideHref(slug),
  });
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "article",
      publishedTime: guide.published,
      modifiedTime: guide.updated,
    },
  };
}

export default async function GuidePage(props: PageProps<"/guides/[slug]">) {
  const { slug } = await props.params;
  const guide = getGuide(slug);
  const load = GUIDE_LOADERS[slug];
  if (!guide || !load) notFound();

  const [{ default: Content }, products, categories] = await Promise.all([
    load(),
    getProductsBySlugs(guide.products),
    getActiveCategories(),
  ]);
  const guideCategories = guide.categories
    .map((s) => categories.find((c) => c.slug === s))
    .filter((c) => c !== undefined);
  const others = GUIDES.filter((g) => g.slug !== slug);
  const path = guideHref(slug);

  return (
    <div className="container-site py-8 sm:py-10">
      <JsonLd
        data={articleLd({
          title: guide.title,
          description: guide.description,
          path,
          published: guide.published,
          updated: guide.updated,
          reviewer: guide.reviewer,
        })}
      />
      <article>
        <header className="max-w-3xl">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Guides", href: "/guides" },
              { name: guide.title },
            ]}
          />
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{guide.title}</h1>
          <p className="mt-4 text-sm text-steel-600">
            By the {siteConfig.name} team · Updated{" "}
            <time dateTime={guide.updated}>{formatGuideDate(guide.updated)}</time> ·{" "}
            {guide.readingMinutes} min read
          </p>
          {guide.reviewer ? (
            <p className="mt-1 text-sm text-steel-600">
              Reviewed by {guide.reviewer.name}, {guide.reviewer.credentials}
            </p>
          ) : null}
        </header>

        <Prose className="mt-6 [&_table]:mt-6 [&>p:first-child]:text-lg">
          <Content />
        </Prose>

        <footer className="mt-10 max-w-3xl rounded-[var(--radius-card)] border border-steel-200 bg-steel-50 p-5 text-sm leading-relaxed text-steel-700">
          <p>
            <strong className="text-steel-900">About this guide.</strong> Written by the{" "}
            {siteConfig.name} team, who supply {siteConfig.brandMark} stainless-steel dental
            instruments in Malaysia. Instrument details are taken from the {siteConfig.brandMark}{" "}
            catalogue.
          </p>
          {guide.reviewer ? (
            <p className="mt-2">
              <strong className="text-steel-900">Reviewed by</strong> {guide.reviewer.name},{" "}
              {guide.reviewer.credentials}.
            </p>
          ) : null}
        </footer>
      </article>

      {products.length > 0 ? (
        <section aria-labelledby="guide-products" className="mt-16">
          <h2 id="guide-products" className="text-xl font-bold">
            Instruments in this guide
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <li key={p.id}>
                <ProductCard product={toSummary(p)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="text-lg font-semibold">Need a quote for a full set?</h2>
          <p className="mt-2 text-steel-600">
            Send us the figure numbers or codes you need and we will confirm stock and pricing on
            WhatsApp.
          </p>
          <div className="mt-4">
            <WhatsAppButton
              message={`Hi ${siteConfig.name}, I read your guide "${guide.title}" and would like a quote.`}
            />
          </div>
        </Panel>
        {guideCategories.length > 0 || others.length > 0 ? (
          <nav aria-labelledby="guide-more" className="rounded-[var(--radius-card)] p-6">
            <h2 id="guide-more" className="text-lg font-semibold">
              Keep browsing
            </h2>
            <ul className="mt-3 space-y-2">
              {guideCategories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={categoryHref(c.slug)}
                    className="font-semibold text-accent-700 underline underline-offset-2"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
              {others.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={guideHref(g.slug)}
                    className="font-semibold text-accent-700 underline underline-offset-2"
                  >
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </div>
  );
}
