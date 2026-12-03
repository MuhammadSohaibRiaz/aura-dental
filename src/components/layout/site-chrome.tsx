import { Analytics } from "@/components/analytics/analytics";
import { CartToast } from "@/components/cart/cart-toast";
import { WhatsAppProvider } from "@/components/whatsapp/whatsapp-context";
import { JsonLd } from "@/components/seo/json-ld";
import { getSiteSettings } from "@/lib/catalog/queries";
import { organizationLd } from "@/lib/seo/jsonld";
import { PromoBar } from "./promo-bar";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Skip link + promo bar + header + main + footer for every public page. */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <WhatsAppProvider number={settings.whatsappNumber}>
      <JsonLd data={organizationLd(settings.whatsappDisplay)} />
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-accent-700 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <PromoBar promo={settings.promoBar} />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter
        whatsappNumber={settings.whatsappNumber}
        whatsappDisplay={settings.whatsappDisplay}
      />
      <CartToast />
      <Analytics />
    </WhatsAppProvider>
  );
}
