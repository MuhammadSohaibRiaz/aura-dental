import { siteConfig } from "@/config/site";
import type { PriceUnit, Sen } from "@/lib/catalog/types";

/** numeric(10,2) from Postgres → integer sen. */
export function toSen(value: number | string | null | undefined): Sen | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "string" ? Number(value) : value;
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}

/** 12345 → "RM 123.45". */
export function formatSen(sen: Sen): string {
  const ringgit = (sen / 100).toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${siteConfig.currencySymbol} ${ringgit}`;
}

/** Text after a price: " each", " per set" or nothing. */
export function unitSuffix(unit: PriceUnit | null | undefined): string {
  return unit === "each" ? " each" : unit === "set" ? " per set" : "";
}

/** Plain decimal string for feeds / schema.org: 12345 → "123.45". */
export function senToDecimal(sen: Sen): string {
  return (sen / 100).toFixed(2);
}

/** Whole-number percent saved, or null when not a real discount. */
export function percentOff(priceSen: Sen | null, compareAtSen: Sen | null): number | null {
  if (priceSen === null || compareAtSen === null || compareAtSen <= priceSen) return null;
  return Math.round(((compareAtSen - priceSen) / compareAtSen) * 100);
}
