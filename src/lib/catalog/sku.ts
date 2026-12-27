/**
 * SKUs starting with "A9-" are internal: they keep orders, feeds and analytics
 * working for products without a catalogue code, but customers never see them.
 */
const INTERNAL_PREFIX = "A9-";

/** The catalogue code to show, or null when the SKU is only internal. */
export function publicSku(sku: string): string | null {
  return sku.startsWith(INTERNAL_PREFIX) ? null : sku;
}
