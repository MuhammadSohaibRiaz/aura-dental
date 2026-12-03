import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { isFilled, siteConfig } from "@/config/site";
import { getSiteSettings } from "@/lib/catalog/queries";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us",
  description:
    "Contact Aura9 Malaysia on WhatsApp for dental instrument orders, quotes and stock questions. Fast replies for clinics, labs and students across Malaysia.",
  path: "/contact",
});

export default async function ContactPage() {
  const { contact } = siteConfig;
  const { whatsappNumber, whatsappDisplay } = await getSiteSettings();
  const address = [
    contact.address.street,
    [contact.address.postcode, contact.address.city].filter(isFilled).join(" "),
    contact.address.state,
    contact.address.country,
  ].filter(isFilled);
  const hasAddress = isFilled(contact.address.street) && isFilled(contact.address.city);

  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader
        title="Contact us"
        intro={
          <p>
            WhatsApp is the quickest way to reach us: send the instruments you need, a figure number
            or a photo, and we&apos;ll reply with availability and price.
          </p>
        }
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Contact" }]} />
      </PageHeader>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section
          aria-labelledby="wa"
          className="rounded-[var(--radius-card)] border border-steel-200 p-6"
        >
          <h2 id="wa" className="text-lg font-semibold">
            WhatsApp &amp; phone
          </h2>
          {isFilled(whatsappDisplay) ? (
            <p className="mt-2 text-2xl font-bold tracking-tight text-steel-900">
              {whatsappDisplay}
            </p>
          ) : null}
          <p className="mt-1 text-steel-600">Message or call us.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <WhatsAppButton
              size="lg"
              label="Chat on WhatsApp"
              message={`Hi ${siteConfig.name}, I have a question:`}
            />
            {isFilled(whatsappNumber) ? (
              <a
                href={`tel:+${whatsappNumber}`}
                className="inline-flex h-12 items-center rounded-full border border-steel-300 px-6 font-semibold text-steel-800 hover:border-accent-700"
              >
                Call
              </a>
            ) : null}
          </div>
        </section>

        <section
          aria-labelledby="other"
          className="rounded-[var(--radius-card)] border border-steel-200 p-6"
        >
          <h2 id="other" className="text-lg font-semibold">
            Other details
          </h2>
          <dl className="mt-3 space-y-3 text-steel-700">
            {isFilled(contact.email) ? (
              <div>
                <dt className="text-sm font-medium text-steel-600">Email</dt>
                <dd>
                  <a
                    href={`mailto:${contact.email}`}
                    className="font-semibold text-accent-700 hover:underline"
                  >
                    {contact.email}
                  </a>
                </dd>
              </div>
            ) : null}
            {isFilled(contact.hours) ? (
              <div>
                <dt className="text-sm font-medium text-steel-600">Hours</dt>
                <dd>{contact.hours}</dd>
              </div>
            ) : null}
            {hasAddress ? (
              <div>
                <dt className="text-sm font-medium text-steel-600">Address</dt>
                <dd>
                  <address className="not-italic">{address.join(", ")}</address>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-sm font-medium text-steel-600">Ordering in quantity?</dt>
              <dd>
                See{" "}
                <Link href="/wholesale" className="font-semibold text-accent-700 hover:underline">
                  clinic &amp; bulk orders
                </Link>
                .
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-steel-600">Delivery &amp; returns</dt>
              <dd>
                See{" "}
                <Link
                  href="/shipping-returns"
                  className="font-semibold text-accent-700 hover:underline"
                >
                  shipping &amp; returns
                </Link>
                .
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
