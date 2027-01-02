"use client";

import { useEffect, useRef, useState } from "react";
import { track, type TrackItem } from "@/lib/analytics/client";
import { useCart, type CartLine } from "@/lib/cart/store";

type Props = {
  line: Omit<CartLine, "qty"> & { qty?: number };
  label?: string;
  disabled?: boolean;
  className?: string;
  /** Name/price for the add_to_cart analytics event. */
  trackItem?: Omit<TrackItem, "qty">;
  /** Called instead of adding, e.g. while an option still has to be chosen. */
  onBlocked?: () => void;
};

export function AddToCartButton({
  line,
  label = "Add to cart",
  disabled,
  className = "",
  trackItem,
  onBlocked,
}: Props) {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (onBlocked) return onBlocked();
        add({ ...line, qty: line.qty ?? 1 });
        if (trackItem) track("add_to_cart", { items: [{ ...trackItem, qty: line.qty ?? 1 }] });
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 2000);
      }}
      className={`inline-flex items-center justify-center rounded-full border border-accent-700 font-semibold text-accent-800 transition-colors hover:bg-accent-50 disabled:cursor-not-allowed disabled:border-steel-300 disabled:text-steel-500 ${className}`}
    >
      <span aria-live="polite">{added ? "Added ✓" : label}</span>
    </button>
  );
}
