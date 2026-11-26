import type { Metadata } from "next";
import Link from "next/link";
import { SiteChrome } from "@/components/layout/site-chrome";
import { SearchForm } from "@/components/layout/search-form";
import { getCategoryNav } from "@/lib/catalog/nav";

export const metadata: Metadata = {
  title: "Page not found",
};

export default async function NotFound() {
  const categories = (await getCategoryNav()).slice(0, 8);
  return (
    <SiteChrome>
      <div className="container-site py-16 sm:py-24">
        <p className="text-sm font-semibold text-accent-700">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Page not found</h1>
        <p className="mt-4 max-w-xl text-steel-600">
          The page you were looking for has moved or no longer exists. Try a search, or pick a
          category below.
        </p>
        <SearchForm id="notfound-search" className="mt-6 max-w-md" />
        <h2 className="mt-10 text-lg font-semibold">Popular categories</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={c.href}
                className="inline-flex rounded-full border border-steel-200 px-4 py-2 text-sm hover:border-accent-600 hover:text-accent-800"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SiteChrome>
  );
}
