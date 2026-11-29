import { after } from "next/server";
import { z } from "zod";
import { absoluteUrl } from "@/config/site";
import { sendMetaCapiEvent } from "@/lib/analytics/meta-capi";
import { customerSchema } from "@/lib/cart/customer";
import { getCartIndex } from "@/lib/cart/index-data";
import { resolveCart } from "@/lib/cart/pricing";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getPublicClient } from "@/lib/supabase/public-client";
import type { Json } from "@/lib/supabase/types";

/**
 * POST /api/enquiries — saves an enquiry-cart submission to the lead log
 * just before WhatsApp/email opens. Prices are recomputed here from the
 * server's catalogue; the browser's numbers are never trusted.
 */

const bodySchema = z.object({
  id: z.uuid(),
  channel: z.enum(["whatsapp", "email"]),
  lines: z
    .array(
      z.object({
        kind: z.enum(["product", "kit"]),
        id: z.string().min(1).max(64),
        sku: z.string().max(64),
        variantId: z.string().max(64).optional(),
        qty: z.number().int().min(1).max(999),
      }),
    )
    .min(1)
    .max(200),
  customer: customerSchema,
  attribution: z.record(z.string().max(40), z.string().max(300)).optional().default({}),
  marketingConsent: z.boolean().optional().default(false),
  /** Honeypot: humans never fill it. */
  website: z.string().max(200).optional().default(""),
});

// Best-effort per-instance rate limit (serverless instances reset; RLS and
// column limits are the hard guard).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // sendBeacon / older browsers may omit it
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return Response.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return Response.json({ ok: false, error: "Too many requests" }, { status: 429 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return Response.json(
      {
        ok: false,
        error: "Invalid enquiry",
        issues: parsed.error.issues.map((i) => i.path.join(".")),
      },
      { status: 400 },
    );
  }
  const body = parsed.data;
  if (body.website) return Response.json({ ok: true, id: body.id }); // silently drop bots

  const totals = resolveCart(await getCartIndex(), body.lines);
  if (totals.lines.length === 0) {
    return Response.json({ ok: false, error: "No available items" }, { status: 422 });
  }

  const items = totals.lines.map((r) => ({
    kind: r.item.kind,
    id: r.item.id,
    sku: r.sku,
    name: r.item.name,
    variant: r.variant?.label ?? null,
    qty: r.line.qty,
    unit_price: r.unitSen === null ? null : r.unitSen / 100,
    line_total: r.lineSen === null ? null : r.lineSen / 100,
  }));
  const c = body.customer;

  if (isSupabaseConfigured) {
    const { error } = await getPublicClient()
      .from("enquiries")
      .insert({
        id: body.id,
        channel: body.channel,
        customer_name: c.name,
        clinic_name: c.clinic || null,
        city: c.city,
        state: c.state,
        phone: c.phone,
        email: c.email || null,
        notes: c.notes || null,
        items: items as unknown as Json,
        subtotal: totals.subtotalSen / 100,
        attribution: body.attribution,
      });
    // A retried submission with the same id is fine.
    if (error && error.code !== "23505") {
      console.error("Enquiry insert failed", error.message);
      return Response.json({ ok: false, error: "Could not save enquiry" }, { status: 500 });
    }
  }

  if (body.marketingConsent) {
    const ua = request.headers.get("user-agent");
    after(() =>
      sendMetaCapiEvent({
        eventName: "Lead",
        eventId: body.id,
        url: absoluteUrl("/cart"),
        ip,
        userAgent: ua,
        phone: c.phone,
        email: c.email || undefined,
        valueSen: totals.subtotalSen || undefined,
      }),
    );
  }

  return Response.json({ ok: true, id: body.id, subtotal: totals.subtotalSen / 100 });
}
