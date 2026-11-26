import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader, Prose } from "@/components/ui/prose";
import { isFilled, siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Sale & Website Use",
  description:
    "The terms that apply when you use the Aura9 Malaysia website and order dental instruments: quotations, prices in ringgit, delivery, returns and liability.",
  path: "/terms",
});

// TODO(owner): have these terms reviewed by a lawyer before launch.
const LAST_UPDATED = "27 November 2026";

export default function TermsPage() {
  const seller = isFilled(siteConfig.legal.entityName)
    ? `${siteConfig.legal.entityName}, trading as ${siteConfig.name}`
    : siteConfig.name;

  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader title="Terms" intro={<p>Last updated: {LAST_UPDATED}</p>}>
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Terms" }]} />
      </PageHeader>

      <Prose className="mt-6">
        <p>
          These terms apply when you use this website and when you order from {seller}
          (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By placing an order you accept them.
        </p>

        <h2>Professional instruments</h2>
        <p>
          Our products are hand instruments for dental and surgical professionals, dental
          laboratories and dental students. Product descriptions explain the design of each
          instrument; how it is used clinically is the responsibility of the practitioner.
        </p>

        <h2>Product information</h2>
        <p>
          We take care to describe each instrument accurately, using its catalogue code and figure
          number. Some products are shown with an illustration instead of a photo; the instrument
          you receive matches the catalogue code and pattern listed.
        </p>

        <h2>Prices and quotations</h2>
        <ul>
          <li>Prices are in Malaysian ringgit (MYR).</li>
          <li>
            Products marked &ldquo;Request quote&rdquo; are priced on request. Prices and
            availability may change until we confirm your order.
          </li>
          <li>Delivery charges, if any, are confirmed with your order.</li>
        </ul>

        <h2>Orders</h2>
        <p>
          Sending your enquiry cart or a message on WhatsApp or by email is a request to order. An
          order is accepted only when we confirm the items, total and delivery details to you. We
          may decline an order, for example if an item is unavailable.
        </p>

        <h2>Payment</h2>
        <p>
          Payment arrangements are confirmed together with your order. Orders are dispatched once
          payment has been arranged as agreed.
        </p>

        <h2>Delivery, returns and faulty items</h2>
        <p>
          Delivery and returns are described on our{" "}
          <Link href="/shipping-returns">shipping &amp; returns</Link> page. Nothing in these terms
          limits the rights you have under Malaysian consumer law.
        </p>

        <h2>Liability</h2>
        <p>
          To the extent the law allows, we are not liable for indirect or consequential loss, and
          our total liability for an order is limited to the amount paid for it.
        </p>

        <h2>Website content</h2>
        <p>
          The content of this website belongs to us and may not be copied for commercial use without
          our permission.
        </p>

        <h2>Personal data</h2>
        <p>
          How we handle personal data is explained in our{" "}
          <Link href="/privacy">privacy notice</Link>.
        </p>

        <h2>Governing law</h2>
        <p>These terms are governed by the laws of Malaysia.</p>
      </Prose>
    </div>
  );
}
