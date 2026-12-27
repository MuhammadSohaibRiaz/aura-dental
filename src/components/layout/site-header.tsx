import Link from "next/link";
import { getCategoryNav, getMainNav } from "@/lib/catalog/nav";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { CartLink } from "./cart-link";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { SearchForm } from "./search-form";

export async function SiteHeader() {
  const [categories, mainNav] = await Promise.all([getCategoryNav(), getMainNav()]);
  const categoryLinks = categories.map((c) => ({ label: c.name, href: c.href }));

  return (
    <header className="sticky top-0 z-30 border-b border-steel-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container-site flex h-16 items-center gap-2 lg:gap-6">
        <MobileNav links={mainNav} categories={categoryLinks} />
        <Logo className="mr-auto lg:mr-0" />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="rounded-full px-3 py-2 text-sm font-medium text-steel-700 hover:bg-steel-100 hover:text-steel-900"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <SearchForm id="header-search" className="hidden flex-1 md:block lg:max-w-sm xl:max-w-md" />

        <div className="flex items-center gap-1 lg:ml-auto">
          {/* Wrappers own the responsive display so it can't clash with the button's own. */}
          <span className="sm:hidden">
            <WhatsAppButton iconOnly label="Order on WhatsApp" />
          </span>
          <span className="hidden sm:block">
            <WhatsAppButton label="WhatsApp" size="sm" />
          </span>
          <CartLink />
        </div>
      </div>
      <div className="container-site pb-3 md:hidden">
        <SearchForm id="header-search-mobile" />
      </div>
    </header>
  );
}
