import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRightIcon } from "@/components/ui/icons";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { getCategoryNav } from "@/lib/catalog/nav";
import { siteConfig } from "@/config/site";

/**
 * Phase 1 skeleton home. The full home template (featured kits, deals strip,
 * guides, catalogue download) arrives in Phase 3 with real catalogue data.
 */
export const metadata: Metadata = {
  title: { absolute: `Dental Instruments Malaysia | ${siteConfig.name}` },
  description:
    "Stainless-steel dental, surgical and orthodontic hand instruments for clinics, labs and students in Malaysia. See prices and order easily on WhatsApp.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const categories = await getCategoryNav();
  return (
    <>
      <section className="border-b border-steel-100 bg-gradient-to-b from-steel-50 to-white">
        <div className="container-site py-14 sm:py-20 lg:py-24">
          <p className="text-sm font-semibold tracking-wide text-accent-700 uppercase">
            For clinics, labs &amp; dental students
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
            {siteConfig.tagline}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-steel-600">
            Stainless-steel dental, surgical, orthodontic and laboratory hand instruments, stamped
            with the {siteConfig.brandMark} mark. Browse prices online, then order on WhatsApp.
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
          </div>
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="container-site py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 id="categories-heading" className="text-2xl font-bold tracking-tight">
            Shop by category
          </h2>
          <Link
            href="/instruments"
            className="inline-flex items-center gap-1 text-sm font-semibold text-accent-700 hover:underline"
          >
            All categories <ChevronRightIcon className="size-4" />
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={c.href}
                className="flex h-full min-h-20 items-center rounded-[var(--radius-card)] border border-steel-200 bg-white p-4 text-sm font-semibold text-steel-800 shadow-[var(--shadow-card)] hover:border-accent-600 hover:text-accent-800"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
