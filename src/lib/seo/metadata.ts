import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

const MAX_TITLE = 60;
const MAX_DESCRIPTION = 160;

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : cut.length).replace(/[,;:.\s]+$/, "")}…`;
}

/**
 * "{Thing} | Dental Instruments Malaysia | {SITE_NAME}", shortened to fit 60
 * characters: drops the middle part first, then trims the thing.
 */
export function pageTitle(thing: string): string {
  const full = `${thing} | Dental Instruments Malaysia | ${siteConfig.name}`;
  if (full.length <= MAX_TITLE) return full;
  const short = `${thing} | ${siteConfig.name}`;
  if (short.length <= MAX_TITLE) return short;
  return `${clip(thing, MAX_TITLE - siteConfig.name.length - 3)} | ${siteConfig.name}`;
}

/**
 * Joins sentences, adding optional extras only while the result stays within
 * 160 characters, so automatic descriptions land in the 140–160 range.
 */
export function fitDescription(base: string, extras: string[]): string {
  let out = base.replace(/\s+/g, " ").trim();
  for (const e of extras) {
    if (out.length >= 140) break;
    const next = `${out} ${e}`;
    if (next.length <= MAX_DESCRIPTION) out = next;
  }
  return out;
}

export function pageDescription(text: string): string {
  return clip(text, MAX_DESCRIPTION);
}

type PageMetaInput = {
  /** Short subject, e.g. "Extraction Forceps". Ignored when `absoluteTitle` is set. */
  title: string;
  absoluteTitle?: string;
  description: string;
  /** Canonical path, e.g. "/instruments/extraction-forceps". */
  path: string;
  noindex?: boolean;
  image?: { url: string; width: number; height: number; alt: string };
};

/** Per-page metadata with a self-referencing canonical. Phase 5 extends this (OG images, JSON-LD). */
export function pageMetadata({
  title,
  absoluteTitle,
  description,
  path,
  noindex,
  image,
}: PageMetaInput): Metadata {
  const fullTitle = absoluteTitle ?? pageTitle(title);
  const desc = pageDescription(description);
  return {
    title: { absolute: fullTitle },
    description: desc,
    alternates: noindex ? undefined : { canonical: path },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: fullTitle,
      description: desc,
      url: path,
      type: "website",
      siteName: siteConfig.name,
      locale: siteConfig.ogLocale,
      ...(image ? { images: [image] } : {}),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description: desc },
  };
}
