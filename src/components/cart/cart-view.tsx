"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { StockBadge } from "@/components/product/stock-badge";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useWhatsAppUrl } from "@/components/whatsapp/whatsapp-context";
import { siteConfig } from "@/config/site";
import { getAttribution, getConsent, track, type TrackItem } from "@/lib/analytics/client";
import {
  customerSchema,
  MALAYSIAN_STATES,
  type Customer,
  type CustomerDraft,
} from "@/lib/cart/customer";
import { resolveCart, type CartIndex, type ResolvedLine } from "@/lib/cart/pricing";
import { lineKey, useCart } from "@/lib/cart/store";
import { cartMessage, mailtoUrl, type MessageLine } from "@/lib/cart/whatsapp";
import { publicSku } from "@/lib/catalog/sku";
import { formatSen } from "@/lib/utils/money";

type Errors = Partial<Record<keyof CustomerDraft, string>>;

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  // RFC 4122 v4 fallback for very old browsers.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const toMessageLine = (r: ResolvedLine): MessageLine => ({
  name: r.item.name,
  sku: r.sku,
  variant: r.variant?.label,
  qty: r.line.qty,
  unitPriceSen: r.unitSen,
});

const toTrackItem = (r: ResolvedLine): TrackItem => ({
  id: r.item.id,
  sku: r.sku,
  name: r.item.name,
  variant: r.variant?.label,
  priceSen: r.unitSen,
  qty: r.line.qty,
});

export function CartView({ index }: { index: CartIndex }) {
  const id = useId();
  const whatsappUrl = useWhatsAppUrl();
  const { lines, customer, hydrated, setQty, remove, clear, setCustomer } = useCart();
  const totals = useMemo(() => resolveCart(index, lines), [index, lines]);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<{
    ref: string;
    href: string;
    channel: "whatsapp" | "email";
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  // Drop lines for products that are no longer on sale.
  useEffect(() => {
    if (!hydrated || totals.missing === 0) return;
    const valid = new Set(totals.lines.map((r) => r.key));
    for (const l of lines) if (!valid.has(lineKey(l))) remove(lineKey(l));
  }, [hydrated, totals, lines, remove]);

  if (!hydrated) {
    return <p className="mt-8 text-steel-600">Loading your cart…</p>;
  }

  if (totals.lines.length === 0) {
    return (
      <div className="mt-8 rounded-[var(--radius-card)] border border-dashed border-steel-300 bg-steel-50 p-8">
        <p className="font-semibold text-steel-900">Your enquiry cart is empty.</p>
        <p className="mt-2 text-steel-600">
          Add instruments from the catalogue, then send the whole list to us on WhatsApp.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/instruments"
            className="inline-flex h-11 items-center rounded-full bg-accent-700 px-6 font-semibold text-white hover:bg-accent-800"
          >
            Browse instruments
          </Link>
          <Link
            href="/kits"
            className="inline-flex h-11 items-center rounded-full border border-steel-300 px-6 font-semibold text-steel-800 hover:border-accent-700"
          >
            See kits
          </Link>
        </div>
      </div>
    );
  }

  const validate = (): Customer | null => {
    const result = customerSchema.safeParse(customer);
    if (result.success) {
      setErrors({});
      return result.data;
    }
    const next: Errors = {};
    for (const issue of result.error.issues) {
      const k = issue.path[0] as keyof CustomerDraft;
      next[k] ??= issue.message;
    }
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return null;
  };

  const buildMessage = (c: Customer, ref: string) =>
    cartMessage({
      lines: totals.lines.map(toMessageLine),
      subtotalSen: totals.subtotalSen,
      unpriced: totals.unpriced,
      customer: c,
      reference: ref,
    });

  const submit = (channel: "whatsapp" | "email") => {
    const c = validate();
    if (!c) return;
    const enquiryId = newId();
    const ref = enquiryId.slice(0, 8).toUpperCase();
    const message = buildMessage(c, ref);
    const href =
      channel === "whatsapp"
        ? whatsappUrl(message)
        : (mailtoUrl(`Order enquiry ${ref} – ${c.name}`, message) ?? "");
    if (!href) return;

    // Save to the lead log without delaying WhatsApp (keepalive survives navigation).
    void fetch("/api/enquiries", {
      method: "POST",
      keepalive: true,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id: enquiryId,
        channel,
        lines,
        customer: c,
        attribution: getAttribution(),
        marketingConsent: getConsent() === "granted",
        website: honeypot.current?.value ?? "",
      }),
    }).catch(() => {
      /* the WhatsApp message still reaches us */
    });

    const items = totals.lines.map(toTrackItem);
    track("begin_checkout", { items, method: channel });
    track("generate_lead", { items, eventId: enquiryId, method: channel });

    setSent({ ref, href, channel });
    if (channel === "whatsapp") {
      // Opened within the click so popup blockers allow it.
      // ("noopener" as a feature makes window.open return null, so detach manually.)
      const win = window.open(href, "_blank");
      if (win) win.opener = null;
      else window.location.href = href;
    } else {
      window.location.href = href;
    }
  };

  const copyText = async () => {
    const c = validate();
    if (!c) return;
    try {
      await navigator.clipboard.writeText(buildMessage(c, newId().slice(0, 8).toUpperCase()));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked */
    }
  };

  const field = (name: keyof CustomerDraft) => ({
    id: `${id}-${name}`,
    name,
    value: customer[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) => {
      setCustomer({ [name]: e.target.value });
      if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
    },
    className:
      "mt-1 h-11 w-full rounded-lg border border-steel-300 bg-white px-3 text-base aria-[invalid]:border-deal focus:border-accent-600 focus:outline-none",
  });

  const errorText = (name: keyof CustomerDraft) =>
    errors[name] ? (
      <p id={`${id}-${name}-error`} className="mt-1 text-sm text-deal">
        {errors[name]}
      </p>
    ) : null;

  const hasEmail = mailtoUrl("", "") !== null;

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_minmax(0,420px)]">
      <section aria-labelledby="cart-items">
        <div className="flex items-center justify-between">
          <h2 id="cart-items" className="text-lg font-semibold">
            {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}
          </h2>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Remove everything from your enquiry cart?")) clear();
            }}
            className="text-sm font-semibold text-steel-600 underline hover:text-deal"
          >
            Clear cart
          </button>
        </div>

        <ul className="mt-4 divide-y divide-steel-200 border-y border-steel-200">
          {totals.lines.map((r) => (
            <li key={r.key} className="flex gap-4 py-4">
              <Image
                src={(r.variant?.image ?? r.item.image).src}
                alt=""
                width={(r.variant?.image ?? r.item.image).width}
                height={(r.variant?.image ?? r.item.image).height}
                sizes="80px"
                className="size-20 shrink-0 rounded-lg border border-steel-200 bg-white object-contain"
              />
              <div className="min-w-0 flex-1">
                <Link
                  href={r.item.href}
                  className="font-semibold text-steel-900 hover:text-accent-700 hover:underline"
                >
                  {r.item.name}
                </Link>
                <p className="mt-0.5 text-sm text-steel-600">
                  {[r.variant?.label, publicSku(r.sku) ? `SKU ${r.sku}` : null]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-steel-700">
                    {r.unitSen === null ? "Price on request" : `${formatSen(r.unitSen)} each`}
                  </span>
                  {r.tier ? (
                    <span className="rounded bg-accent-50 px-1.5 py-0.5 text-xs font-semibold text-accent-800">
                      Bulk price
                    </span>
                  ) : null}
                  {r.stock !== "in_stock" ? <StockBadge stock={r.stock} /> : null}
                </div>
                {r.nextTier ? (
                  <p className="mt-1 text-xs text-steel-600">
                    Buy {r.nextTier.minQty}+ for {formatSen(r.nextTier.priceSen)} each
                  </p>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-full border border-steel-300">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${r.item.name}`}
                      onClick={() =>
                        r.line.qty > 1 ? setQty(r.key, r.line.qty - 1) : remove(r.key)
                      }
                      className="size-9 rounded-l-full text-lg hover:bg-steel-100"
                    >
                      −
                    </button>
                    <label className="sr-only" htmlFor={`${id}-qty-${r.key}`}>
                      Quantity of {r.item.name}
                    </label>
                    <input
                      id={`${id}-qty-${r.key}`}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={999}
                      value={r.line.qty}
                      onChange={(e) => setQty(r.key, Number(e.target.value) || 1)}
                      className="h-9 w-14 [appearance:textfield] border-x border-steel-300 text-center text-base [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${r.item.name}`}
                      onClick={() => setQty(r.key, r.line.qty + 1)}
                      className="size-9 rounded-r-full text-lg hover:bg-steel-100"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-steel-900">
                      {r.lineSen === null ? "On request" : formatSen(r.lineSen)}
                    </span>
                    <button
                      type="button"
                      onClick={() => remove(r.key)}
                      className="text-sm text-steel-600 underline hover:text-deal"
                    >
                      Remove<span className="sr-only"> {r.item.name}</span>
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1 text-right">
          <div className="flex justify-end gap-6">
            <dt className="text-steel-600">Subtotal{totals.unpriced ? " (priced items)" : ""}</dt>
            <dd className="w-28 font-bold text-steel-900">{formatSen(totals.subtotalSen)}</dd>
          </div>
          {totals.unpriced ? (
            <p className="text-sm text-steel-600">
              + {totals.unpriced} item{totals.unpriced === 1 ? "" : "s"} priced on request
            </p>
          ) : null}
          <p className="text-sm text-steel-600">Delivery is confirmed with your order.</p>
        </dl>
      </section>

      <section aria-labelledby="your-details" className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-[var(--radius-card)] border border-steel-200 bg-steel-50 p-5 sm:p-6">
          <h2 id="your-details" className="text-lg font-semibold">
            Your details
          </h2>
          <p className="mt-1 text-sm text-steel-600">
            We add these to your WhatsApp message so we can confirm the order and delivery.
          </p>

          <form
            ref={formRef}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              submit("whatsapp");
            }}
            className="mt-4 space-y-3"
          >
            <div>
              <label htmlFor={`${id}-name`} className="text-sm font-medium text-steel-800">
                Name{" "}
                <span aria-hidden className="text-deal">
                  *
                </span>
              </label>
              <input {...field("name")} autoComplete="name" required />
              {errorText("name")}
            </div>
            <div>
              <label htmlFor={`${id}-clinic`} className="text-sm font-medium text-steel-800">
                Clinic / institution <span className="text-steel-500">(optional)</span>
              </label>
              <input {...field("clinic")} autoComplete="organization" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`${id}-city`} className="text-sm font-medium text-steel-800">
                  City / town{" "}
                  <span aria-hidden className="text-deal">
                    *
                  </span>
                </label>
                <input {...field("city")} autoComplete="address-level2" required />
                {errorText("city")}
              </div>
              <div>
                <label htmlFor={`${id}-state`} className="text-sm font-medium text-steel-800">
                  State{" "}
                  <span aria-hidden className="text-deal">
                    *
                  </span>
                </label>
                <select {...field("state")} autoComplete="address-level1" required>
                  <option value="">Choose…</option>
                  {MALAYSIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {errorText("state")}
              </div>
            </div>
            <div>
              <label htmlFor={`${id}-phone`} className="text-sm font-medium text-steel-800">
                Phone / WhatsApp{" "}
                <span aria-hidden className="text-deal">
                  *
                </span>
              </label>
              <input
                {...field("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                placeholder="012-345 6789"
              />
              {errorText("phone")}
            </div>
            <div>
              <label htmlFor={`${id}-email`} className="text-sm font-medium text-steel-800">
                Email <span className="text-steel-500">(optional)</span>
              </label>
              <input {...field("email")} type="email" autoComplete="email" />
              {errorText("email")}
            </div>
            <div>
              <label htmlFor={`${id}-notes`} className="text-sm font-medium text-steel-800">
                Notes <span className="text-steel-500">(optional)</span>
              </label>
              <textarea
                {...field("notes")}
                rows={3}
                className="mt-1 w-full rounded-lg border border-steel-300 bg-white px-3 py-2 text-base focus:border-accent-600 focus:outline-none"
              />
            </div>

            {/* Honeypot for bots; hidden from people and assistive tech. */}
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor={`${id}-website`}>Website</label>
              <input
                ref={honeypot}
                id={`${id}-website`}
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-whatsapp font-semibold text-white hover:bg-whatsapp-hover"
            >
              <WhatsAppIcon className="size-5" />
              Order on WhatsApp
            </button>
            <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
              {hasEmail ? (
                <button
                  type="button"
                  onClick={() => submit("email")}
                  className="font-semibold text-accent-700 underline"
                >
                  Send by email instead
                </button>
              ) : null}
              <button
                type="button"
                onClick={copyText}
                className="font-semibold text-accent-700 underline"
              >
                {copied ? "Copied ✓" : "Copy order text"}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-steel-600">
              Sending opens WhatsApp with your order ready to send; nothing is charged. We confirm
              the total and delivery before dispatch. Your details are handled under our{" "}
              <Link href="/privacy" className="underline">
                privacy notice
              </Link>
              .
            </p>
          </form>
        </div>

        {sent ? (
          <div
            role="status"
            className="mt-4 rounded-[var(--radius-card)] border border-emerald-200 bg-emerald-50 p-5"
          >
            <p className="font-semibold text-steel-900">
              Your order is ready to send. Ref {sent.ref}
            </p>
            <p className="mt-1 text-sm text-steel-700">
              {sent.channel === "whatsapp"
                ? "Press send in WhatsApp to reach us. We'll reply to confirm availability, the total and delivery."
                : "Send the email from your mail app and we'll reply to confirm."}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <a
                href={sent.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-accent-700 underline"
              >
                {sent.channel === "whatsapp" ? "Open WhatsApp again" : "Open email again"}
              </a>
              <button
                type="button"
                onClick={() => {
                  clear();
                  setSent(null);
                }}
                className="font-semibold text-steel-700 underline"
              >
                Done, clear my cart
              </button>
            </div>
          </div>
        ) : null}

        <p className="mt-4 text-center text-sm text-steel-600">
          Questions first?{" "}
          <a
            href={whatsappUrl(`Hi ${siteConfig.name}, I have a question about my order.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent-700 underline"
          >
            Chat with us
          </a>
        </p>
      </section>
    </div>
  );
}
