import Link from "next/link";
import type { PromoBarData } from "@/lib/catalog/types";
import { PromoDismissButton } from "./promo-dismiss-button";

export const PROMO_STORAGE_KEY = "aura9-promo-dismissed";

/**
 * Inline script for <head> (root layout): marks <html data-promo-dismissed>
 * before first paint when this promo was dismissed, so CSS hides the bar with
 * no layout shift. It must stay in <head>: an inline script in <body> after
 * the stylesheet waits for the CSS and delays the hero (LCP).
 */
export function promoBarHeadScript(promoId: string): string {
  return `try{if(localStorage.getItem(${JSON.stringify(PROMO_STORAGE_KEY)})===${JSON.stringify(promoId)})document.documentElement.setAttribute("data-promo-dismissed","")}catch(e){}`;
}

/** Promo bar: active promotion from the admin, else the site.ts default. */
export function PromoBar({ promo }: { promo: PromoBarData | null }) {
  if (!promo || !promo.message) return null;

  return (
    <>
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
    </>
  );
}
