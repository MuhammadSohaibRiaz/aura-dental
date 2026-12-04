import Link from "next/link";
import { ChevronRightIcon } from "@/components/ui/icons";
import { type GuideMeta, guideHref } from "@/lib/guides/registry";

/** "Buying guides" link list for category and product pages (guides → back to products). */
export function RelatedGuides({
  guides,
  className = "",
  compact = false,
}: {
  guides: GuideMeta[];
  className?: string;
  /** Smaller variant for the product page sidebar. */
  compact?: boolean;
}) {
  if (!guides.length) return null;
  return (
    <aside
      aria-labelledby="related-guides"
      className={`rounded-[var(--radius-card)] border border-steel-200 bg-white ${compact ? "p-4" : "p-5"} ${className}`}
    >
      <h2
        id="related-guides"
        className={compact ? "font-semibold text-steel-900" : "text-lg font-semibold"}
      >
        {guides.length > 1 ? "Buying guides" : "Buying guide"}
      </h2>
      <ul className="mt-2 space-y-2">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link
              href={guideHref(g.slug)}
              className="group inline-flex items-start gap-1 text-sm font-semibold text-accent-800 hover:underline"
            >
              <span>{g.title}</span>
              <ChevronRightIcon className="mt-0.5 size-4 shrink-0" />
            </Link>
            {compact ? null : (
              <p className="mt-0.5 text-sm text-steel-600">{g.readingMinutes} min read</p>
            )}
          </li>
        ))}
      </ul>
    </aside>
  );
}
