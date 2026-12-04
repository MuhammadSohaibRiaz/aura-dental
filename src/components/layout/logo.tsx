import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

/**
 * Brand logos from public/brand (outlined SVGs, see public/brand/README.txt).
 *  - "header":        navy tile (tooth + aura9 + MALAYSIA), 40 px mobile / 48 px desktop
 *  - "wordmark":      stacked aura9 / MALAYSIA for light backgrounds
 *  - "wordmark-white": same for dark backgrounds
 * Rebrand = replace these files; dimensions below are the SVG viewBox sizes.
 */
const LOGOS = {
  header: { src: "/brand/aura9-header-tile.svg", width: 282, height: 96 },
  wordmark: { src: "/brand/aura9-wordmark.svg", width: 281, height: 140 },
  "wordmark-white": { src: "/brand/aura9-wordmark-white.svg", width: 281, height: 140 },
} as const;

export type LogoVariant = keyof typeof LOGOS;

export function LogoImage({
  variant,
  className = "",
  preload,
}: {
  variant: LogoVariant;
  className?: string;
  preload?: boolean;
}) {
  const l = LOGOS[variant];
  return (
    <Image
      src={l.src}
      alt={siteConfig.name}
      width={l.width}
      height={l.height}
      preload={preload}
      className={`w-auto ${className}`}
    />
  );
}

/** Logo linking home. Header: tile at h-10 (40 px) → sm:h-12 (48 px). */
export function Logo({
  variant = "header",
  className = "",
}: {
  variant?: LogoVariant;
  className?: string;
}) {
  return (
    <Link href="/" className={`inline-flex shrink-0 items-center ${className}`}>
      <LogoImage variant={variant} className={variant === "header" ? "h-10 sm:h-12" : "h-14"} />
    </Link>
  );
}
