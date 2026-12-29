/**
 * THE single source of brand, contact, currency and promo constants.
 *
 * Rebranding = edit this file + swap the files in /public/brand.
 * Nothing else in the codebase may hard-code these values.
 *
 * Values starting with "TODO:" or left empty are unknown and are hidden
 * from the UI until filled (see `isFilled`). Never invent them.
 */

export type AccentTheme = "teal" | "navy";

export type PromoBar = {
  /** Change the id whenever the message changes so dismissals reset. */
  id: string;
  enabled: boolean;
  message: string;
  href?: string;
  linkLabel?: string;
};

export const siteConfig = {
  name: "Aura9 Malaysia",
  /** Short brand name (used for Product.brand). The instruments are NOT stamped with it. */
  brandMark: "Aura9",
  domain: "aura9.my",
  /** Canonical origin. Overridable per environment (preview deploys, local). */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://aura9.my").replace(/\/$/, ""),
  tagline: "Professional dental instruments, delivered across Malaysia",
  description:
    "Stainless-steel dental, surgical, orthodontic and laboratory hand instruments for clinics, labs and dental students across Malaysia. Order easily on WhatsApp.",
  locale: "en-MY",
  ogLocale: "en_MY",
  country: "MY",
  currency: "MYR",
  currencySymbol: "RM",

  contact: {
    /** E.164 without "+". Confirmed by owner (the PDF catalogue numbers are old). */
    whatsappNumber: "601111860592",
    phoneDisplay: "+60 11-1186 0592",
    /** Confirmed by owner (28 Dec 2026). */
    email: "info@aura9.my",
    /** Leave empty for "no public address" (LocalBusiness schema is then skipped). */
    address: {
      street: "",
      city: "",
      state: "",
      postcode: "",
      country: "Malaysia",
    },
    /** TODO: confirm business hours. */
    hours: "",
  },

  legal: {
    /** Registered legal entity name. Rendered only when filled. */
    entityName: "",
    /** SSM registration number. Rendered only when filled. */
    registrationNo: "",
    /** Medical Device Authority licence no. Footer shows it only when filled. */
    mdaLicenceNo: "",
  },

  /** TODO: add real profile URLs once they exist (used in Organization.sameAs). */
  social: {
    instagram: "",
    facebook: "",
    tiktok: "",
  },

  theme: {
    /** Proposed accents: "teal" (default) or "navy". */
    accent: "teal" as AccentTheme,
  },

  promoBar: {
    id: "launch-2026",
    enabled: true,
    message: "Clinic & bulk orders: ask us on WhatsApp for tiered pricing.",
    href: "/wholesale",
    linkLabel: "Wholesale",
  } satisfies PromoBar as PromoBar,

  /**
   * Downloadable PDF catalogue, e.g. "/catalogue/aura9-catalogue-2026.pdf" in /public.
   * Updated catalogue supplied by the owner (Dec 2026). Replace the file to update it.
   */
  catalogueFile: "/downloads/Aura9-Malaysia-Catalogue.pdf",
  /** Shown as "PDF, 12 MB" next to the download link. */
  catalogueFileSize: "PDF, 15 MB",

  /**
   * Shipping & returns facts. Every empty value is hidden on the site and the
   * page falls back to "ask us on WhatsApp". TODO(owner): fill these in.
   */
  shipping: {
    /** e.g. "1-3 working days" */
    westMalaysiaDelivery: "",
    /** e.g. "3-7 working days" */
    eastMalaysiaDelivery: "",
    /** e.g. "Flat RM 10 per order" */
    shippingFee: "",
    /** Confirmed by owner (29 Dec 2026): free everywhere in Malaysia, no minimum. */
    freeShippingNote: "On every order, anywhere in Malaysia, including Sabah and Sarawak.",
    /** e.g. "J&T Express, Pos Laju" */
    couriers: "",
    /** e.g. 7 (days after delivery); 0 = not stated yet */
    returnWindowDays: 0,
    /** Extra return conditions as short sentences. */
    returnConditions: [] as string[],
  },

  feeds: {
    /**
     * Google product taxonomy for the Merchant / Meta feeds.
     * TODO(owner): confirm in Merchant Center (Products → category suggestions).
     */
    googleProductCategory: "Business & Industrial > Medical > Medical Instruments",
  },

  analytics: {
    ga4Id: process.env.NEXT_PUBLIC_GA4_ID ?? "",
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "",
    tiktokPixelId: process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID ?? "",
    googleSiteVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "",
    // Bing Webmaster Tools (msvalidate.01) and Meta Business domain verification.
    bingSiteVerification: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ?? "",
    metaDomainVerification: process.env.NEXT_PUBLIC_META_DOMAIN_VERIFICATION ?? "",
  },
} as const;

export type SiteConfig = typeof siteConfig;

/** True when a config value is known (not empty, not a TODO marker). */
export function isFilled(value: string | undefined | null): value is string {
  return !!value && value.trim() !== "" && !value.trim().startsWith("TODO");
}

/**
 * Build a wa.me link. Pass the effective number (admin override) where known;
 * defaults to the number above. Without any number WhatsApp asks the user to pick a chat.
 */
export function whatsappUrl(
  text?: string,
  rawNumber: string = siteConfig.contact.whatsappNumber,
): string {
  const number = rawNumber.replace(/\D/g, "");
  const base = `https://wa.me/${number}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Absolute URL for a site path (already absolute URLs are returned unchanged). */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
