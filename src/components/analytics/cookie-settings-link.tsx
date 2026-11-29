"use client";

import { analyticsEnabled, resetConsent } from "@/lib/analytics/client";

/** Footer link that reopens the cookie banner. Hidden when no analytics is configured. */
export function CookieSettingsLink() {
  if (!analyticsEnabled) return null;
  return (
    <button type="button" onClick={resetConsent} className="text-left hover:underline">
      Cookie settings
    </button>
  );
}
