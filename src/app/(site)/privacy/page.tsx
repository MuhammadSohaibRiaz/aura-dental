import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader, Prose } from "@/components/ui/prose";
import { isFilled, siteConfig } from "@/config/site";
import { getSiteSettings } from "@/lib/catalog/queries";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Notice (PDPA)",
  description:
    "How Aura9 Malaysia collects, uses and protects personal data under Malaysia's Personal Data Protection Act 2010, and how to access or correct your data.",
  path: "/privacy",
});

// TODO(owner): have this notice reviewed by a lawyer and add the Bahasa Malaysia
// version the PDPA requires before launch.
const LAST_UPDATED = "27 November 2026";

export default async function PrivacyPage() {
  const { legal, contact } = siteConfig;
  const { whatsappDisplay } = await getSiteSettings();
  const who = isFilled(legal.entityName)
    ? `${legal.entityName}${isFilled(legal.registrationNo) ? ` (${legal.registrationNo})` : ""}, trading as ${siteConfig.name}`
    : siteConfig.name;

  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader title="Privacy notice" intro={<p>Last updated: {LAST_UPDATED}</p>}>
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Privacy" }]} />
      </PageHeader>

      <Prose className="mt-6">
        <p>
          This notice explains how {who} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) handles personal data
          in line with Malaysia&apos;s Personal Data Protection Act 2010 (PDPA).
        </p>

        <h2>Personal data we collect</h2>
        <ul>
          <li>
            <strong>Order and enquiry details</strong> you give us: your name, clinic or
            institution, city and state, phone number, email address, the instruments you ask about
            and any notes.
          </li>
          <li>
            <strong>Messages</strong> you send us on WhatsApp or by email.
          </li>
          <li>
            <strong>Website usage data</strong>, such as pages visited and the device and browser
            used, collected through analytics and advertising cookies{" "}
            <em>only if you accept them</em>.
          </li>
        </ul>
        <p>
          You do not need an account to use this website, and we do not collect payment card details
          on it.
        </p>

        <h2>How we use it</h2>
        <ul>
          <li>To reply to enquiries, prepare quotations and process and deliver orders.</li>
          <li>To keep records of enquiries and orders for accounting and after-sales support.</li>
          <li>
            With your consent, to measure how the website is used and to show relevant adverts on
            platforms such as Meta (Facebook, Instagram) and TikTok.
          </li>
          <li>To meet legal and regulatory obligations.</li>
        </ul>

        <h2>Who we share it with</h2>
        <ul>
          <li>
            Our partner in Malaysia who packs and dispatches orders, and the courier delivering
            them.
          </li>
          <li>
            Service providers that run this website and our messaging, including website hosting,
            our database provider and WhatsApp (Meta).
          </li>
          <li>Analytics and advertising providers, only if you have accepted those cookies.</li>
          <li>Authorities, where the law requires it.</li>
        </ul>
        <p>We do not sell personal data.</p>

        <h2>Data stored outside Malaysia</h2>
        <p>
          Some of our service providers store data outside Malaysia; for example, our database is
          hosted in Singapore and WhatsApp messages are handled by Meta. We use providers that
          protect personal data to a standard comparable to the PDPA.
        </p>

        <h2>How long we keep it</h2>
        <p>
          We keep enquiry and order records only as long as needed for the purposes above, including
          accounting and legal requirements, and then delete or anonymise them.
        </p>

        <h2>Cookies</h2>
        <p>
          Essential browser storage keeps your enquiry cart, the order details you type into the
          cart form and your cookie choice on your own device; they are not sent to us until you
          send an order. Analytics and advertising cookies are only set if you accept them in the
          cookie banner, and you can change your choice at any time with the &ldquo;Cookie
          settings&rdquo; link at the bottom of every page.
        </p>

        <h2>Your rights</h2>
        <p>Under the PDPA you may ask us to:</p>
        <ul>
          <li>give you access to the personal data we hold about you;</li>
          <li>correct personal data that is inaccurate, incomplete or out of date;</li>
          <li>stop or limit processing of your data, or withdraw consent for marketing.</li>
        </ul>
        <p>
          Giving us your details is voluntary, but without them we may not be able to reply to your
          enquiry or deliver an order.
        </p>

        <h2>Contact us about your data</h2>
        <p>
          Send requests or questions about this notice to us on WhatsApp
          {isFilled(whatsappDisplay) ? ` (${whatsappDisplay})` : ""}
          {isFilled(contact.email) ? (
            <>
              {" "}
              or by email to <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </>
          ) : null}
          . See also our <Link href="/terms">terms</Link>.
        </p>
      </Prose>
    </div>
  );
}
