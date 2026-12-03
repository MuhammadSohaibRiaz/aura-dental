import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd } from "@/lib/seo/jsonld";
import { ChevronRightIcon } from "./icons";

export type Crumb = { name: string; href?: string };

/** Visual breadcrumbs plus matching BreadcrumbList JSON-LD. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <>
      <JsonLd data={breadcrumbLd(items)} />
      <nav aria-label="Breadcrumb" className="text-sm text-steel-600">
        <ol className="flex flex-wrap items-center gap-1">
          {items.map((c, i) => (
            <li key={`${c.name}-${i}`} className="flex items-center gap-1">
              {i > 0 ? <ChevronRightIcon className="size-3.5 text-steel-400" /> : null}
              {c.href && i < items.length - 1 ? (
                <Link href={c.href} className="hover:text-accent-700 hover:underline">
                  {c.name}
                </Link>
              ) : (
                <span
                  aria-current={i === items.length - 1 ? "page" : undefined}
                  className="text-steel-800"
                >
                  {c.name}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
