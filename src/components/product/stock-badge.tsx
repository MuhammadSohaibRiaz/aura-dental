import type { StockStatus } from "@/lib/catalog/types";

const LABELS: Record<StockStatus, { text: string; cls: string }> = {
  in_stock: { text: "In stock", cls: "bg-emerald-50 text-stock-in" },
  low: { text: "Low stock", cls: "bg-amber-50 text-stock-low" },
  preorder: { text: "Pre-order", cls: "bg-sky-50 text-sky-800" },
  out: { text: "Out of stock", cls: "bg-steel-100 text-stock-out" },
};

export function stockLabel(stock: StockStatus): string {
  return LABELS[stock].text;
}

export function StockBadge({ stock, className = "" }: { stock: StockStatus; className?: string }) {
  const { text, cls } = LABELS[stock];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${cls} ${className}`}
    >
      {text}
    </span>
  );
}
