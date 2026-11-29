"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";
import {
  analyticsEnabled,
  captureAttribution,
  CONSENT_EVENT,
  getConsent,
  setConsent,
  type Consent,
  type TrackItem,
  track,
} from "@/lib/analytics/client";

const { ga4Id, metaPixelId, tiktokPixelId } = siteConfig.analytics;

/** Analytics scripts (after consent) + PDPA cookie banner + attribution capture. */
function subscribe(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_EVENT, onChange);
}

export function Analytics() {
  // undefined on the server and during hydration; then the stored choice.
  const consent = useSyncExternalStore<Consent | undefined>(subscribe, getConsent, () => undefined);

  useEffect(() => {
    captureAttribution();
  }, []);

  if (!analyticsEnabled || consent === undefined) return null;

  return (
    <>
      {consent === "granted" ? <AnalyticsScripts /> : null}
      {consent === null ? <ConsentBanner /> : null}
    </>
  );
}

function AnalyticsScripts() {
  return (
    <>
      {ga4Id ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(ga4Id)});`}
          </Script>
        </>
      ) : null}
      {metaPixelId ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(metaPixelId)});fbq('track','PageView');`}
        </Script>
      ) : null}
      {tiktokPixelId ? (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript";o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load(${JSON.stringify(tiktokPixelId)});ttq.page()}(window,document,"ttq");`}
        </Script>
      ) : null}
    </>
  );
}

/** Fixed to the bottom of the viewport, so it never shifts page content (CLS 0). */
function ConsentBanner() {
  return (
    <div
      role="region"
      aria-label="Cookie choices"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-steel-200 bg-white p-4 shadow-[0_-4px_16px_rgb(0_0_0/0.08)]"
    >
      <div className="container-site flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-steel-700">
          We use optional cookies to measure visits and improve our ads. Your enquiry cart works
          either way. See our{" "}
          <Link href="/privacy" className="font-semibold text-accent-700 underline">
            privacy notice
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setConsent("denied")}
            className="h-10 rounded-full border border-steel-300 px-5 text-sm font-semibold text-steel-800 hover:border-steel-500"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => setConsent("granted")}
            className="h-10 rounded-full bg-accent-700 px-5 text-sm font-semibold text-white hover:bg-accent-800"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}

/** Fires view_item once when a product page is shown. */
export function TrackViewItem({ item }: { item: TrackItem }) {
  useEffect(() => {
    track("view_item", { items: [item] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.sku]);
  return null;
}
