import Link from "next/link";
import { siteConfig } from "@/config/site";
import { PromoDismissButton } from "./promo-dismiss-button";

export const PROMO_STORAGE_KEY = "aura9-promo-dismissed";

/**
 * Inline script for <head>: marks <html data-promo-dismissed> before first
 * paint when the current promo was dismissed, so CSS hides the bar with no
 * layout shift.
 */
export function promoBarHeadScript(): string {
  const id = JSON.stringify(siteConfig.promoBar.id);
  const key = JSON.stringify(PROMO_STORAGE_KEY);
  return `try{if(localStorage.getItem(${key})===${id})document.documentElement.setAttribute("data-promo-dismissed","")}catch(e){}`;
}

export function PromoBar() {
  const promo = siteConfig.promoBar;
  if (!promo.enabled || !promo.message) return null;

  return (
    <div id="promo-bar" className="bg-accent-800 text-white">
      <div className="container-site flex min-h-10 items-center justify-center gap-2 py-2 text-center text-sm">
        <p>
          {promo.message}{" "}
          {promo.href && promo.linkLabel ? (
            <Link href={promo.href} className="font-semibold underline underline-offset-2">
              {promo.linkLabel}
            </Link>
          ) : null}
        </p>
        <PromoDismissButton storageKey={PROMO_STORAGE_KEY} promoId={promo.id} />
      </div>
    </div>
  );
}
