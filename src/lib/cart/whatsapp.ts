import { absoluteUrl, isFilled, siteConfig } from "@/config/site";
import { publicSku } from "@/lib/catalog/sku";
import { formatSen } from "@/lib/utils/money";
import type { Customer } from "./customer";

export type MessageLine = {
  name: string;
  sku: string;
  variant?: string | null;
  qty: number;
  unitPriceSen: number | null;
  url?: string;
};

/** Plain-text order line: "• Examination Set, Medium × 2 = RM 90.00" (plus the catalogue code, if any). */
export function formatLine(l: MessageLine): string {
  const label = l.variant ? `${l.name}, ${l.variant}` : l.name;
  const price = l.unitPriceSen === null ? "price on request" : formatSen(l.unitPriceSen * l.qty);
  return `• ${label}${publicSku(l.sku) ? ` (${l.sku})` : ""} × ${l.qty} = ${price}`;
}

/** Quick order message for a single product (product page "Order on WhatsApp"). */
export function singleProductMessage(line: MessageLine): string {
  return [
    `Hi ${siteConfig.name}, I'd like to order:`,
    formatLine(line),
    line.url ? `Product: ${absoluteUrl(line.url)}` : "",
    "",
    "Please confirm availability and delivery to my area. Thank you!",
  ]
    .filter((s, i, a) => s !== "" || a[i - 1] !== "")
    .join("\n");
}

/** Full enquiry-cart order: lines, subtotal and customer details. */
export function cartMessage({
  lines,
  subtotalSen,
  unpriced,
  customer,
  reference,
}: {
  lines: MessageLine[];
  subtotalSen: number;
  unpriced: number;
  customer: Customer;
  reference?: string;
}): string {
  const total =
    unpriced === 0
      ? `Subtotal: ${formatSen(subtotalSen)}`
      : subtotalSen > 0
        ? `Subtotal (priced items): ${formatSen(subtotalSen)} + ${unpriced} item${unpriced === 1 ? "" : "s"} on request`
        : "Prices: please quote";
  const details = [
    `Name: ${customer.name}`,
    customer.clinic ? `Clinic: ${customer.clinic}` : "",
    `Location: ${customer.city}, ${customer.state}`,
    `Phone: ${customer.phone}`,
    customer.email ? `Email: ${customer.email}` : "",
    customer.notes ? `Notes: ${customer.notes}` : "",
  ].filter(Boolean);

  return [
    `Hi ${siteConfig.name}, I'd like to order:`,
    "",
    ...lines.map(formatLine),
    "",
    total,
    isFilled(siteConfig.shipping.freeShippingNote)
      ? "Delivery: free within Malaysia"
      : "Delivery: to be confirmed",
    "",
    ...details,
    reference ? `Ref: ${reference}` : "",
    "",
    "Please confirm availability, the total and delivery. Thank you!",
  ]
    .filter((s, i, a) => s !== "" || (i > 0 && a[i - 1] !== ""))
    .join("\n")
    .trim();
}

/** mailto: link for the email fallback (null when no email is configured). */
export function mailtoUrl(subject: string, body: string): string | null {
  const to = siteConfig.contact.email.trim();
  if (!to || to.startsWith("TODO")) return null;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
