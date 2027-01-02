import type { PriceUnit } from "@/lib/catalog/types";
import { formatSen, percentOff, unitSuffix } from "@/lib/utils/money";

type Props = {
  priceSen: number | null;
  compareAtPriceSen?: number | null;
  fromPrice?: boolean;
  unit?: PriceUnit | null;
  size?: "sm" | "lg";
  className?: string;
};

/** "RM 49.50", "From RM 45.00", or "Request quote"; deals show strikethrough + % off. */
export function Price({
  priceSen,
  compareAtPriceSen = null,
  fromPrice,
  unit,
  size = "sm",
  className = "",
}: Props) {
  const big = size === "lg";
  if (priceSen === null) {
    return (
      <p className={`font-semibold text-steel-700 ${big ? "text-xl" : "text-sm"} ${className}`}>
        Request quote
      </p>
    );
  }
  const off = percentOff(priceSen, compareAtPriceSen);
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className={`font-bold text-steel-900 ${big ? "text-2xl" : "text-base"}`}>
        {fromPrice ? <span className="text-sm font-medium text-steel-600">From </span> : null}
        {formatSen(priceSen)}
        {unit ? (
          <span className="text-sm font-medium text-steel-600">{unitSuffix(unit)}</span>
        ) : null}
      </span>
      {off !== null && compareAtPriceSen !== null ? (
        <>
          <s className={`text-steel-500 ${big ? "text-base" : "text-sm"}`}>
            <span className="sr-only">Was </span>
            {formatSen(compareAtPriceSen)}
          </s>
          <span className="rounded bg-red-50 px-1.5 py-0.5 text-xs font-semibold text-deal">
            {off}% off
          </span>
        </>
      ) : null}
    </p>
  );
}
