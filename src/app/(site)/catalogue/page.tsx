import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { isFilled, siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";

const hasFile = isFilled(siteConfig.catalogueFile);

export const metadata: Metadata = pageMetadata({
  title: "Download the Dental Instruments Catalogue",
  description:
    "Download the Aura9 dental instruments catalogue (PDF) with figure numbers and catalogue codes, or ask for the latest edition on WhatsApp. Free, no sign-up.",
  path: "/catalogue",
  // Until a current PDF is published there is nothing to download, so keep it out of the index.
  noindex: !hasFile,
});

export default function CataloguePage() {
  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader
        title="PDF catalogue"
        intro={
          <p>
            The {siteConfig.brandMark} catalogue lists our instruments by category with catalogue
            codes and figure numbers. It is free to download, with no sign-up.
          </p>
        }
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Catalogue" }]} />
      </PageHeader>

      <div className="mt-8 flex flex-wrap gap-3">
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
