import Link from "next/link";
import { cacheLife } from "next/cache";
import { infoNav, legalNav } from "@/config/navigation";
import { CookieSettingsLink } from "@/components/analytics/cookie-settings-link";
import { getCategoryNav } from "@/lib/catalog/nav";
import { isFilled, siteConfig, whatsappUrl } from "@/config/site";
import { Logo } from "./logo";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export async function SiteFooter({
  whatsappNumber,
  whatsappDisplay,
}: {
  whatsappNumber: string;
  whatsappDisplay: string;
}) {
  const categories = await getCategoryNav();
  const { contact, legal } = siteConfig;
  const address = [
    contact.address.street,
    contact.address.postcode && contact.address.city
      ? `${contact.address.postcode} ${contact.address.city}`
      : contact.address.city,
    contact.address.state,
  ].filter(isFilled);

  return (
    <footer className="mt-16 border-t border-steel-200 bg-steel-50 text-sm text-steel-700">
      <div className="container-site grid gap-10 py-12 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Logo variant="wordmark" />
          <p className="mt-3 max-w-xs leading-relaxed">{siteConfig.tagline}.</p>
          <ul className="mt-4 space-y-1.5">
            <li>
              <a
                href={whatsappUrl(undefined, whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-accent-700 hover:underline"
              >
                WhatsApp{isFilled(whatsappDisplay) ? `: ${whatsappDisplay}` : ""}
              </a>
            </li>
            {isFilled(contact.email) ? (
              <li>
                <a href={`mailto:${contact.email}`} className="hover:underline">
                  {contact.email}
                </a>
              </li>
            ) : null}
            {address.length > 0 ? (
              <li>
                <address className="not-italic">{address.join(", ")}</address>
              </li>
            ) : null}
            {isFilled(contact.hours) ? <li>{contact.hours}</li> : null}
          </ul>
        </div>

        <nav aria-labelledby="footer-categories" className="lg:col-span-6">
          <h2 id="footer-categories" className="text-sm font-semibold text-steel-900">
            Instrument categories
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={c.href} className="hover:text-accent-700 hover:underline">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-info" className="lg:col-span-3">
          <h2 id="footer-info" className="text-sm font-semibold text-steel-900">
            Information
          </h2>
          <ul className="mt-3 space-y-1.5">
            {[...infoNav, ...legalNav].map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} className="hover:text-accent-700 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-steel-200">
        <div className="container-site flex flex-col gap-1 py-5 text-xs text-steel-600 sm:flex-row sm:flex-wrap sm:gap-x-4">
          <p>
            © <CopyrightYear /> {isFilled(legal.entityName) ? legal.entityName : siteConfig.name}
            {isFilled(legal.registrationNo) ? ` (${legal.registrationNo})` : ""}
          </p>
          <p>
            Website by{" "}
            <a
              href="https://rapidnextech.com"
              target="_blank"
              rel="noopener"
              className="hover:text-accent-700 hover:underline"
            >
              RapidNexTech
            </a>
          </p>
          {isFilled(legal.mdaLicenceNo) ? <p>MDA licence no. {legal.mdaLicenceNo}</p> : null}
          <CookieSettingsLink />
          <p>Instruments for dental professionals. Prices in {siteConfig.currency}.</p>
        </div>
      </div>
    </footer>
  );
}
