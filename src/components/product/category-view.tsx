import Link from "next/link";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { siteConfig } from "@/config/site";
import type { Category, ProductSummary } from "@/lib/catalog/types";
import { JsonLd } from "@/components/seo/json-ld";
import { faqLd, itemListLd } from "@/lib/seo/jsonld";
import { CategoryBrowser } from "./category-browser";
import { RelatedGuides } from "@/components/guides/related-guides";
import type { GuideMeta } from "@/lib/guides/registry";

function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} className={i > 0 ? "mt-3" : undefined}>
            {p}
          </p>
        ))}
    </>
  );
}

/** Short factual intro used until the 150-250 word category copy is written (Phase 6). */
export function fallbackIntro(name: string, count: number): string {
  return count > 0
    ? `${count} ${name.toLowerCase()} stamped with the ${siteConfig.brandMark} mark, with figure numbers and patterns listed on every product. Stock is held in Malaysia; add what you need to your enquiry cart or order directly on WhatsApp.`
    : `We supply ${name.toLowerCase()} from the ${siteConfig.brandMark} catalogue. Products for this category are being added to the website; message us on WhatsApp with the pattern or figure number you need and we will confirm availability and price.`;
}

export function CategoryView({
  category,
  crumbs,
  subcategories,
  products,
  siblings,
  guides = [],
}: {
  category: Category;
  crumbs: Crumb[];
  subcategories: { name: string; href: string }[];
  products: ProductSummary[];
  siblings: { name: string; href: string }[];
  guides?: GuideMeta[];
}) {
  return (
    <div className="container-site py-8 sm:py-10">
      <JsonLd
        data={[
          products.length
            ? itemListLd(
                category.name,
                products.map((p) => ({ name: p.name, href: p.href })),
              )
            : null,
          faqLd(category.faqs),
        ]}
      />
      <PageHeader
        title={category.name}
        intro={
          <Paragraphs text={category.intro ?? fallbackIntro(category.name, products.length)} />
        }
      >
        <Breadcrumbs items={crumbs} />
      </PageHeader>

      {subcategories.length > 0 ? (
        <nav aria-label="Subcategories" className="mt-6">
          <ul className="flex flex-wrap gap-2">
            {subcategories.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="inline-flex rounded-full border border-steel-200 px-4 py-2 text-sm hover:border-accent-600 hover:text-accent-800"
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className="mt-8">
        {products.length > 0 ? (
          <CategoryBrowser products={products} />
        ) : (
          <div className="rounded-[var(--radius-card)] border border-dashed border-steel-300 bg-steel-50 p-8 text-center">
            <p className="font-semibold text-steel-900">
              Products for this category are coming to the website soon.
            </p>
            <p className="mt-2 text-steel-600">
              Tell us the pattern or figure number you need and we&apos;ll reply with availability
              and price.
            </p>
            <WhatsAppButton
              className="mt-5"
              label="Ask on WhatsApp"
              message={`Hi ${siteConfig.name}, I'm looking for ${category.name.toLowerCase()}:`}
            />
          </div>
        )}
      </div>

      {category.buyingGuide ? (
        <section aria-labelledby="buying-guide" className="mt-14 max-w-3xl">
          <h2 id="buying-guide" className="text-xl font-bold">
            How to choose {category.name.toLowerCase()}
          </h2>
          <div className="mt-3 leading-relaxed text-steel-700">
            <Paragraphs text={category.buyingGuide} />
          </div>
        </section>
      ) : null}

      <RelatedGuides guides={guides} className="mt-12 max-w-3xl" />

      {category.faqs.length > 0 ? (
        <section aria-labelledby="faqs" className="mt-12 max-w-3xl">
          <h2 id="faqs" className="text-xl font-bold">
            Frequently asked questions
          </h2>
          <dl className="mt-4 divide-y divide-steel-200 border-y border-steel-200">
            {category.faqs.map((f) => (
              <div key={f.question} className="py-4">
                <dt className="font-semibold text-steel-900">{f.question}</dt>
                <dd className="mt-1 text-steel-700">{f.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {siblings.length > 0 ? (
        <nav aria-labelledby="more-categories" className="mt-14">
          <h2 id="more-categories" className="text-lg font-semibold">
            More instrument categories
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {siblings.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="inline-flex rounded-full border border-steel-200 px-3 py-1.5 text-sm text-steel-700 hover:border-accent-600 hover:text-accent-800"
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
