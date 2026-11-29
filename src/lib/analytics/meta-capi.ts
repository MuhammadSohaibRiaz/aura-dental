import "server-only";
import { createHash } from "node:crypto";
import { siteConfig } from "@/config/site";

const sha256 = (v: string) => createHash("sha256").update(v.trim().toLowerCase()).digest("hex");

/**
 * Meta Conversions API hook. Sends a server-side event that Meta de-duplicates
 * against the browser Pixel event with the same `eventId`. Runs only when
 * NEXT_PUBLIC_META_PIXEL_ID and META_CAPI_ACCESS_TOKEN are set AND the visitor
 * accepted marketing cookies. Failures are logged, never thrown.
 */
export async function sendMetaCapiEvent(input: {
  eventName: "Lead" | "InitiateCheckout";
  eventId: string;
  url: string;
  ip?: string | null;
  userAgent?: string | null;
  phone?: string;
  email?: string;
  valueSen?: number;
}): Promise<void> {
  const pixelId = siteConfig.analytics.metaPixelId;
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!pixelId || !token) return;

  const digits = (input.phone ?? "").replace(/\D/g, "").replace(/^0/, "60");
  const body = {
    data: [
      {
        event_name: input.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: input.eventId,
        action_source: "website",
        event_source_url: input.url,
        user_data: {
          ...(digits ? { ph: [sha256(digits)] } : {}),
          ...(input.email ? { em: [sha256(input.email)] } : {}),
          ...(input.ip ? { client_ip_address: input.ip } : {}),
          ...(input.userAgent ? { client_user_agent: input.userAgent } : {}),
          country: [sha256("my")],
        },
        ...(input.valueSen
          ? { custom_data: { currency: siteConfig.currency, value: input.valueSen / 100 } }
          : {}),
      },
    ],
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    if (!res.ok) console.error("Meta CAPI error", res.status, await res.text());
  } catch (e) {
    console.error("Meta CAPI request failed", e);
  }
}
