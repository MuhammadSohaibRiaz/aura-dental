import Link from "next/link";
import type { PromoBarData } from "@/lib/catalog/types";
import { PromoDismissButton } from "./promo-dismiss-button";

export const PROMO_STORAGE_KEY = "aura9-promo-dismissed";

/**
 * Promo bar: active promotion from the admin, else the site.ts default.
 * The inline script runs before the bar is parsed and marks
 * <html data-promo-dismissed> when this promo was dismissed earlier, so CSS
 * hides it before first paint (no layout shift).
 */
export function PromoBar({ promo }: { promo: PromoBarData | null }) {
  if (!promo || !promo.message) return null;
  const script = `try{if(localStorage.getItem(${JSON.stringify(PROMO_STORAGE_KEY)})===${JSON.stringify(promo.id)})document.documentElement.setAttribute("data-promo-dismissed","")}catch(e){}`;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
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
