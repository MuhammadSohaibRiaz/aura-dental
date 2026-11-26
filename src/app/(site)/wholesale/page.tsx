import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader, Prose } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Wholesale & Clinic Orders",
  description:
    "Bulk and clinic pricing on Aura9 dental instruments for clinics, groups, dental schools and distributors in Malaysia. Send your list on WhatsApp for a quote.",
  path: "/wholesale",
});

const AUDIENCES = [
  {
    title: "Clinics & dental groups",
    text: "Equipping a new clinic, adding a surgery or restocking several branches. Send your list and we'll quote for the whole order.",
    message: "Hi, I'd like a clinic quote for the following instruments:",
  },
  {
    title: "Dental schools & students",
    text: "Class or year-group orders for student instrument lists. Tell us the list, the number of students and the date you need them.",
    message: "Hi, I'd like a quote for a student instrument list. Number of students:",
  },
  {
    title: "Distributors & resellers",
    text: "Interested in stocking Aura9 instruments? Tell us about your business and the regions you cover.",
    message: "Hi, I'm interested in distributing Aura9 instruments. My business:",
  },
];

export default function WholesalePage() {
  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader
        title="Clinic & bulk orders"
        intro={
          <p>
            Ordering more than a few instruments? We quote on the whole list, with pricing for your
            quantities and delivery details, so you know the total before anything is sent.
          </p>
        }
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Wholesale" }]} />
      </PageHeader>

      <ul className="mt-10 grid gap-4 md:grid-cols-3">
        {AUDIENCES.map((a) => (
          <li
            key={a.title}
            className="flex flex-col rounded-[var(--radius-card)] border border-steel-200 p-6"
          >
            <h2 className="text-lg font-semibold">{a.title}</h2>
            <p className="mt-2 flex-1 text-steel-600">{a.text}</p>
            <WhatsAppButton
              className="mt-5 self-start"
              label="Request a quote"
              message={a.message}
            />
          </li>
        ))}
      </ul>

      <Prose className="mt-12">
        <h2>How a bulk order works</h2>
        <ol>
          <li>
            Build your list: add instruments to the <Link href="/cart">enquiry cart</Link>, or send
            figure numbers, catalogue codes or photos on WhatsApp.
          </li>
          <li>We confirm availability, pricing for your quantities and delivery to your area.</li>
          <li>
            You approve the quotation; we arrange payment and dispatch from our stock in Malaysia.
          </li>
        </ol>
        <h2>Quotations for purchasing departments</h2>
        <p>
          If your clinic or institution needs a written quotation before ordering, mention it in
          your message along with the name it should be addressed to.
        </p>
        <p>
          Where a product shows clinic pricing tiers, the price per unit drops automatically as the
          quantity in your cart reaches each tier.
        </p>
      </Prose>

      <div className="mt-10">
        <WhatsAppButton
          size="lg"
          label="Send your list on WhatsApp"
          message={`Hi ${siteConfig.name}, I'd like a bulk quote for:`}
        />
      </div>
    </div>
  );
}
