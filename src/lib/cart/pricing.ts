/**
 * Cart pricing shared by the browser (cart page) and the server (enquiry API).
 * The server always re-prices from its own catalogue snapshot, so a tampered
 * cart in localStorage cannot change what is saved or sent.
 */
import type { ImageRef, StockStatus } from "@/lib/catalog/types";
import type { CartLine } from "./store";

export type PriceTier = { minQty: number; priceSen: number; variantId: string | null };

export type CartIndexVariant = {
  id: string;
  label: string;
  sku: string;
  priceSen: number | null;
  stock: StockStatus;
  /** Own picture of this option, if any. */
  image?: ImageRef;
};

export type CartIndexItem = {
  kind: "product" | "kit";
  id: string;
  sku: string;
  name: string;
  href: string;
  image: ImageRef;
  priceSen: number | null;
  stock: StockStatus;
  variants: CartIndexVariant[];
  tiers: PriceTier[];
};

/** Keyed by `${kind}:${id}`. */
export type CartIndex = Record<string, CartIndexItem>;

export type ResolvedLine = {
  key: string;
  line: CartLine;
  item: CartIndexItem;
  variant: CartIndexVariant | null;
  sku: string;
  stock: StockStatus;
  /** Unit price after bulk tiers; null = price on request. */
  unitSen: number | null;
  /** Base unit price before tiers. */
  baseSen: number | null;
  lineSen: number | null;
  tier: PriceTier | null;
  nextTier: PriceTier | null;
};

export const itemKey = (kind: string, id: string) => `${kind}:${id}`;

export function resolveLine(index: CartIndex, line: CartLine): ResolvedLine | null {
  const item = index[itemKey(line.kind, line.id)];
  if (!item) return null;
  const variant = line.variantId
    ? (item.variants.find((v) => v.id === line.variantId) ?? null)
    : null;
  if (line.variantId && !variant) return null;

  const baseSen = variant?.priceSen ?? item.priceSen;
  const tiers = item.tiers
    .filter((t) => t.variantId === null || t.variantId === (variant?.id ?? null))
    .sort((a, b) => a.minQty - b.minQty);
  const tier =
    baseSen === null ? null : ([...tiers].reverse().find((t) => line.qty >= t.minQty) ?? null);
  const nextTier = baseSen === null ? null : (tiers.find((t) => t.minQty > line.qty) ?? null);
  const unitSen = tier ? tier.priceSen : baseSen;

  return {
    key: `${line.kind}:${line.id}:${line.variantId ?? ""}`,
    line,
    item,
    variant,
    sku: variant?.sku ?? item.sku,
    stock: variant?.stock ?? item.stock,
    unitSen,
    baseSen,
    lineSen: unitSen === null ? null : unitSen * line.qty,
    tier,
    nextTier,
  };
}

export type CartTotals = {
  lines: ResolvedLine[];
  /** Lines in localStorage that are no longer on sale. */
  missing: number;
  /** Sum of priced lines only. */
  subtotalSen: number;
  /** Number of lines with "price on request". */
  unpriced: number;
  itemCount: number;
};

export function resolveCart(index: CartIndex, lines: CartLine[]): CartTotals {
  const resolved: ResolvedLine[] = [];
  let missing = 0;
  for (const l of lines) {
    const r = resolveLine(index, l);
    if (r) resolved.push(r);
    else missing++;
  }
  return {
    lines: resolved,
    missing,
    subtotalSen: resolved.reduce((s, r) => s + (r.lineSen ?? 0), 0),
    unpriced: resolved.filter((r) => r.unitSen === null).length,
    itemCount: resolved.reduce((s, r) => s + r.line.qty, 0),
  };
}
