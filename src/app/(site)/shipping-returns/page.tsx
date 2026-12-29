import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader, Prose } from "@/components/ui/prose";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { isFilled, siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Shipping & Returns",
  description:
    "How Aura9 Malaysia delivers dental instruments across Malaysia from local stock, what delivery costs, and what to do if something is wrong with your order.",
  path: "/shipping-returns",
});

export default function ShippingReturnsPage() {
  const s = siteConfig.shipping;
  const facts: [string, string][] = (
    [
      ["Peninsular Malaysia", s.westMalaysiaDelivery],
      ["Sabah & Sarawak", s.eastMalaysiaDelivery],
      ["Delivery fee", s.shippingFee],
      ["Free delivery", s.freeShippingNote],
      ["Couriers", s.couriers],
    ] as [string, string][]
  ).filter(([, v]) => isFilled(v));

  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader
        title="Shipping & returns"
        intro={
          <p>
            Orders are dispatched from our stock in Malaysia by our local partner. We confirm the
            total, including delivery, before your order is sent.
          </p>
        }
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Shipping & returns" }]} />
      </PageHeader>

      <Prose className="mt-8">
        <h2>Delivery within Malaysia</h2>
        {facts.length ? (
          <>
            <ul>
              {facts.map(([k, v]) => (
                <li key={k}>
                  <strong>{k}:</strong> {v}
                </li>
              ))}
            </ul>
            {isFilled(s.westMalaysiaDelivery) ? null : (
              <p>
                Delivery time depends on your location and the size of the order. We confirm it on
                WhatsApp before anything is dispatched.
              </p>
            )}
          </>
        ) : (
          <p>
            Delivery time and cost depend on your location and the size of the order. We confirm
            both on WhatsApp when we confirm your order, before anything is dispatched.
          </p>
        )}

        <h2>When your parcel arrives</h2>
        <p>
          Please check the instruments when they arrive. If anything is missing, damaged or not what
          you ordered, message us straight away with your name, the order details and photos so we
          can look into it.
        </p>

        <h2>Returns</h2>
        {s.returnWindowDays > 0 ? (
          <p>
            You can ask to return an item within {s.returnWindowDays} days of delivery. Contact us
            first on WhatsApp so we can confirm how to send it back.
          </p>
        ) : (
          <p>
            If you need to return an item, contact us on WhatsApp first so we can confirm the
            options for your order before you send anything back.
          </p>
        )}
        {s.returnConditions.length ? (
          <ul>
            {s.returnConditions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        ) : null}
        <p>
          For questions about an order, see our <Link href="/contact">contact page</Link> or our{" "}
          <Link href="/terms">terms</Link>.
        </p>
      </Prose>

      <div className="mt-10">
        <WhatsAppButton
          label="Ask about delivery"
          message={`Hi ${siteConfig.name}, how long does delivery take to:`}
        />
      </div>
    </div>
  );
}
