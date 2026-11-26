import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader, Panel, Prose } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { siteConfig } from "@/config/site";
import { getTopCategories } from "@/lib/catalog/queries";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About Us: Where Our Instruments Come From",
  description:
    "Who we are, where Aura9 instruments are made, and how orders are stocked and dispatched in Malaysia. Dental hand instruments for clinics, labs and students.",
  path: "/about",
});

export default async function AboutPage() {
  const categories = await getTopCategories();

  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader
        title={`About ${siteConfig.name}`}
        intro={
          <p>
            We supply stainless-steel dental hand instruments to clinics, dental labs and students
            in Malaysia, with stock held locally and orders taken on WhatsApp.
          </p>
        }
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "About" }]} />
      </PageHeader>

      <Prose className="mt-8">
        <h2>What we sell</h2>
        <p>
          Our range covers {categories.length} categories of hand instruments: extraction forceps
          and elevators, periodontal scalers and curettes, restorative and filling instruments,
          orthodontic pliers, needle holders, scissors, retractors, impression trays, laboratory
          instruments and more. The full {siteConfig.brandMark} catalogue lists well over a thousand
          patterns, each identified by a catalogue code and, where it applies, its figure number.
        </p>

        <h2>Where the instruments are made</h2>
        <p>
          {siteConfig.brandMark} instruments are manufactured in Sialkot, Pakistan, a city with a
          long history of making surgical and dental hand instruments. Every instrument carries the{" "}
          {siteConfig.brandMark} mark, so you can identify it on the tray and reorder the same
          pattern later.
        </p>

        <h2>How ordering works</h2>
        <p>
          Stock is held in Malaysia and our partner in Malaysia packs and dispatches orders. You can
          browse prices on this website, add instruments to an enquiry cart and send the list to us
          on WhatsApp, or message us directly with the patterns you need. We confirm availability,
          the total and delivery before anything is sent. Details are on our{" "}
          <Link href="/shipping-returns">shipping &amp; returns</Link> page.
        </p>

        <h2>Looking after your instruments</h2>
        <p>
          Stainless steel stays in good condition when it is cleaned and dried properly. Our basic
          guidance:
        </p>
        <ul>
          <li>Rinse instruments straight after use to remove blood and debris.</li>
          <li>
            Clean with a detergent made for surgical instruments and a soft brush. Never use steel
            wool or caustic cleaners.
          </li>
          <li>Dry thoroughly before wrapping or storage; moisture left behind causes staining.</li>
          <li>
            Do not leave instruments in cold sterilising solutions for long periods, and avoid
            prolonged contact with iodine, phenol or acidic solutions.
          </li>
          <li>
            Check the water used in your autoclave: iron, calcium or copper in the water can stain
            stainless steel.
          </li>
          <li>Do not process stainless-steel instruments together with chrome-plated ones.</li>
        </ul>

        <h2>Who we work with</h2>
        <p>
          General dental clinics, orthodontists, oral surgeons, dental laboratories and dental
          students. Clinics, groups and dental schools ordering in quantity can ask for{" "}
          <Link href="/wholesale">wholesale pricing</Link>.
        </p>
      </Prose>

      <Panel className="mt-12 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Questions about a pattern or an order?</h2>
          <p className="mt-1 text-steel-600">Message us and a member of our team will reply.</p>
        </div>
        <WhatsAppButton label="WhatsApp us" />
      </Panel>
    </div>
  );
}
