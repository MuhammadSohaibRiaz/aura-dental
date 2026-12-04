import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/prose";
import { JsonLd } from "@/components/seo/json-ld";
import { formatGuideDate, GUIDES, guideHref } from "@/lib/guides/registry";
import { itemListLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Buying Guides for Dental Instruments",
  description:
    "Practical buying guides to dental hand instruments: choosing extraction forceps, comparing impression trays and more, from the Aura9 Malaysia team.",
  path: "/guides",
});

export default function GuidesPage() {
  const guides = [...GUIDES].sort((a, b) => (a.updated < b.updated ? 1 : -1));

  return (
    <div className="container-site py-8 sm:py-10">
      <JsonLd
        data={itemListLd(
          "Buying guides",
          guides.map((g) => ({ name: g.title, href: guideHref(g.slug) })),
        )}
      />
      <PageHeader
        title="Buying guides"
        intro={
          <p>
            Plain-English guides to choosing dental hand instruments: what the patterns and figure
            numbers mean, how the options differ, and what to check before you order.
          </p>
        }
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Guides" }]} />
      </PageHeader>

      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {guides.map((g) => (
          <li key={g.slug}>
            <article className="relative flex h-full flex-col rounded-[var(--radius-card)] border border-steel-200 bg-white p-6 shadow-[var(--shadow-card)] transition-colors hover:border-accent-600">
              <h2 className="text-lg leading-snug font-bold">
                <Link href={guideHref(g.slug)} className="after:absolute after:inset-0">
                  {g.title}
                </Link>
              </h2>
              <p className="mt-3 flex-1 text-steel-600">{g.description}</p>
              <p className="mt-4 text-sm text-steel-500">
                Updated <time dateTime={g.updated}>{formatGuideDate(g.updated)}</time> ·{" "}
                {g.readingMinutes} min read
              </p>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
