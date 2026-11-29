"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart/store";

/** "Added to your enquiry cart" confirmation. Fixed position, so no layout shift. */
export function CartToast() {
  const lastAddedAt = useCart((s) => s.lastAddedAt);
  const pathname = usePathname();
  const [hiddenFor, setHiddenFor] = useState(0);

  useEffect(() => {
    if (!lastAddedAt) return;
    const t = window.setTimeout(() => setHiddenFor(lastAddedAt), 4000);
    return () => window.clearTimeout(t);
  }, [lastAddedAt]);

  const show = lastAddedAt !== 0 && hiddenFor !== lastAddedAt && pathname !== "/cart";

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center px-4 md:bottom-6"
    >
      {show ? (
        <div className="pointer-events-auto flex items-center gap-4 rounded-full bg-steel-900 px-5 py-3 text-sm text-white shadow-lg">
          <span>Added to your enquiry cart</span>
          <Link href="/cart" className="font-semibold text-accent-200 underline underline-offset-2">
            View cart
          </Link>
        </div>
      ) : null}
    </div>
  );
}
