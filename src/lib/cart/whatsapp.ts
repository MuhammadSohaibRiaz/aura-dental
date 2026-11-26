import { absoluteUrl, siteConfig } from "@/config/site";
import { formatSen } from "@/lib/utils/money";

export type MessageLine = {
  name: string;
  sku: string;
  variant?: string | null;
  qty: number;
  unitPriceSen: number | null;
  url?: string;
};

/** Plain-text order line: "• Coupland Elevator, No. 2 (786-303) × 2 = RM 90.00". */
export function formatLine(l: MessageLine): string {
  const label = l.variant ? `${l.name}, ${l.variant}` : l.name;
  const price = l.unitPriceSen === null ? "price on request" : formatSen(l.unitPriceSen * l.qty);
  return `• ${label} (${l.sku}) × ${l.qty} = ${price}`;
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
