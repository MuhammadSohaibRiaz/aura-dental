"use client";

import { siteConfig } from "@/config/site";

/**
 * Consent-aware analytics for GA4, Meta Pixel and TikTok Pixel.
 * Nothing is loaded or sent until the visitor accepts in the cookie banner
 * (PDPA). Events no-op when the corresponding script isn't loaded.
 */

const CONSENT_KEY = "aura9-consent";
const ATTR_KEY = "aura9-attribution";
export const CONSENT_EVENT = "aura9:consent";

export type Consent = "granted" | "denied" | null;

export const analyticsEnabled = Boolean(
  siteConfig.analytics.ga4Id ||
  siteConfig.analytics.metaPixelId ||
  siteConfig.analytics.tiktokPixelId,
);

export function getConsent(): Consent {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: "granted" | "denied") {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* storage unavailable: choice lasts for this page view */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

/** Forget the choice so the banner shows again ("Cookie settings" link). */
export function resetConsent() {
  try {
    window.localStorage.removeItem(CONSENT_KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: null }));
}

// ---------------------------------------------------------------------------
// Attribution (first touch per browser session): utm_*, click ids, landing page
// ---------------------------------------------------------------------------

const ATTR_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "fbclid",
  "ttclid",
];

export function captureAttribution() {
  try {
    if (window.sessionStorage.getItem(ATTR_KEY)) return;
    const url = new URL(window.location.href);
    const data: Record<string, string> = { landing: url.pathname };
    for (const p of ATTR_PARAMS) {
      const v = url.searchParams.get(p);
      if (v) data[p] = v.slice(0, 200);
    }
    if (document.referrer && !document.referrer.startsWith(window.location.origin)) {
      data.referrer = document.referrer.slice(0, 200);
    }
    window.sessionStorage.setItem(ATTR_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

export function getAttribution(): Record<string, string> {
  try {
    return JSON.parse(window.sessionStorage.getItem(ATTR_KEY) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

export type TrackItem = {
  id: string;
  sku: string;
  name: string;
  variant?: string | null;
  priceSen: number | null;
  qty: number;
};

type EventName = "view_item" | "add_to_cart" | "begin_checkout" | "generate_lead";

type Win = Window & {
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
  ttq?: { track: (name: string, params?: Record<string, unknown>) => void };
};

const META: Record<EventName, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  generate_lead: "Lead",
};

const TIKTOK: Record<EventName, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  generate_lead: "SubmitForm",
};

export function track(
  name: EventName,
  opts: { items: TrackItem[]; eventId?: string; method?: string },
  retried = false,
) {
  if (getConsent() !== "granted") return;
  const w = window as Win;
  // Pixel stubs are created by scripts that run after hydration; retry once so
  // events fired on mount (view_item) are not lost.
  if (!retried && !w.gtag && !w.fbq && !w.ttq) {
    window.setTimeout(() => track(name, opts, true), 1500);
    return;
  }
  const { items, eventId, method } = opts;
  const currency = siteConfig.currency;
  const value = items.reduce((s, i) => s + (i.priceSen ?? 0) * i.qty, 0) / 100;

  w.gtag?.("event", name, {
    currency,
    value,
    ...(method ? { method } : {}),
    items: items.map((i) => ({
      item_id: i.sku,
      item_name: i.name,
      item_variant: i.variant ?? undefined,
      price: i.priceSen === null ? undefined : i.priceSen / 100,
      quantity: i.qty,
    })),
  });

  w.fbq?.(
    "track",
    META[name],
    {
      currency,
      value,
      content_type: "product",
      content_ids: items.map((i) => i.sku),
      num_items: items.reduce((s, i) => s + i.qty, 0),
    },
    eventId ? { eventID: eventId } : undefined,
  );

  w.ttq?.track(TIKTOK[name], {
    currency,
    value,
    contents: items.map((i) => ({
      content_id: i.sku,
      content_name: i.name,
      quantity: i.qty,
      price: i.priceSen === null ? undefined : i.priceSen / 100,
    })),
    ...(eventId ? { event_id: eventId } : {}),
  });
}
