import Link from "next/link";
import { siteConfig } from "@/config/site";

/**
 * Text wordmark until real logo files arrive (TODO: owner to supply).
 * Swap for <Image src="/brand/logo.svg"> when available.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`inline-flex min-w-0 items-center gap-2 font-display text-base font-bold tracking-tight whitespace-nowrap text-steel-900 sm:text-lg ${className}`}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        aria-hidden
        focusable={false}
        className="shrink-0 text-accent-700"
      >
        <rect width="28" height="28" rx="7" fill="currentColor" />
        <path
          d="M8 20 13.2 7h1.6L20 20M10.3 15h7.4"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{siteConfig.name}</span>
    </Link>
  );
}
