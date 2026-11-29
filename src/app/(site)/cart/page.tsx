import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/prose";
import { getCartIndex } from "@/lib/cart/index-data";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Enquiry Cart",
  description: "Review your instrument list and send it to us on WhatsApp.",
  path: "/cart",
  noindex: true,
});

/**
 * Static page: the price list is built on the server from the cached catalogue
 * and embedded, so the browser never queries the database for prices.
 */
export default async function CartPage() {
  const index = await getCartIndex();
  return (
    <div className="container-site py-8 sm:py-10">
      <PageHeader
        title="Your enquiry cart"
        intro={<p>Check your list, add your details, then send it to us on WhatsApp.</p>}
      >
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Enquiry cart" }]} />
      </PageHeader>
      <CartView index={index} />
    </div>
  );
}
