"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CartIcon } from "@/components/ui/icons";
import { selectItemCount, useCart } from "@/lib/cart/store";

/**
 * Cart icon with item count. The store is rehydrated from localStorage after
 * mount so server and client HTML match; the badge is absolutely positioned
 * so it appearing never shifts layout.
 */
export function CartLink() {
  const count = useCart(selectItemCount);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    void Promise.resolve(useCart.persist.rehydrate()).then(() => setHydrated(true));
  }, []);

  const shown = hydrated && count > 0;
  const label = shown ? `Enquiry cart, ${count} item${count === 1 ? "" : "s"}` : "Enquiry cart";

  return (
    <Link
      href="/cart"
      // The cart renders from localStorage on arrival; prefetching its code on
      // every page only competes with the page's own loading.
      prefetch={false}
      aria-label={label}
      className="relative inline-flex size-11 items-center justify-center rounded-full text-steel-700 hover:bg-steel-100 hover:text-steel-900"
    >
      <CartIcon className="size-6" />
      {shown ? (
        <span
          aria-hidden
          className="absolute top-1 right-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-accent-700 px-1 text-[0.6875rem] leading-5 font-semibold text-white"
        >
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  );
}
