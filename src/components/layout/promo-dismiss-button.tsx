"use client";

import { CloseIcon } from "@/components/ui/icons";

export function PromoDismissButton({
  storageKey,
  promoId,
}: {
  storageKey: string;
  promoId: string;
}) {
  return (
    <button
      type="button"
      aria-label="Dismiss announcement"
      className="-my-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full hover:bg-white/15"
      onClick={() => {
        try {
          window.localStorage.setItem(storageKey, promoId);
        } catch {
          /* storage unavailable: hide for this page view only */
        }
        document.documentElement.setAttribute("data-promo-dismissed", "");
      }}
    >
      <CloseIcon className="size-4" />
    </button>
  );
}
