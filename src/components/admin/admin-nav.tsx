"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/lib/admin/session-actions";

export const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/quick-edit", label: "Prices & stock" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/kits", label: "Kits" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/promotions", label: "Promotions" },
  { href: "/admin/redirects", label: "Redirects" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminNav() {
  return <AdminNavList pathname={usePathname()} />;
}

/** Also rendered (with no active link) as the Suspense fallback while the URL is read. */
export function AdminNavList({ pathname }: { pathname: string | null }) {
  const active = (href: string) =>
    pathname !== null && (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {ADMIN_LINKS.map((l) => (
          <li key={l.href} className="shrink-0">
            <Link
              href={l.href}
              aria-current={active(l.href) ? "page" : undefined}
              className="block rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-steel-700 hover:bg-steel-100 aria-[current=page]:bg-accent-50 aria-[current=page]:text-accent-800"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
      <form action={signOut} className="hidden lg:block">
        <button
          type="submit"
          className="mt-4 w-full rounded-lg px-3 py-2 text-left text-sm text-steel-600 hover:bg-steel-100"
        >
          Sign out
        </button>
      </form>
    </nav>
  );
}
