"use client";

import { useId, useRef, useState, type MouseEvent } from "react";
import { useWhatsAppUrl } from "@/components/whatsapp/whatsapp-context";
import { track } from "@/lib/analytics/client";
import { singleProductMessage } from "@/lib/cart/whatsapp";
import { optionGroups, variantParts } from "@/lib/catalog/options";
import { publicSku } from "@/lib/catalog/sku";
import type { BulkTier, PriceUnit, StockStatus, Variant } from "@/lib/catalog/types";
import { formatSen, unitSuffix } from "@/lib/utils/money";
import { WhatsAppIcon } from "@/components/ui/icons";
import { AddToCartButton } from "./add-to-cart-button";
import { Price } from "./price";
import { useProductImage } from "./product-image-context";
import { StockBadge } from "./stock-badge";

type Props = {
  kind: "product" | "kit";
  id: string;
  sku: string;
  name: string;
  href: string;
  priceSen: number | null;
  compareAtPriceSen: number | null;
  stock: StockStatus;
  variants: Variant[];
  optionNames?: string[];
  /** No option is preselected; ordering asks for one first. */
  optionRequired?: boolean;
  priceUnit?: PriceUnit | null;
  /** Gallery position of each option's own picture. */
  variantImageIndex?: Record<string, number>;
  bulkTiers: BulkTier[];
};

/**
 * Price, options, quantity, Add to cart and Order on WhatsApp — plus the
 * sticky bottom bar on mobile (price + WhatsApp + Add to cart).
 */
export function ProductPurchase(props: Props) {
  const id = useId();
  const whatsappUrl = useWhatsAppUrl();
  const [variantId, setVariantId] = useState<string | null>(
    props.optionRequired ? null : (props.variants[0]?.id ?? null),
  );
  const [askOption, setAskOption] = useState(false);
  const firstOption = useRef<HTMLFieldSetElement>(null);
  const [qty, setQty] = useState(1);
  const { setActive } = useProductImage();

  const variant = props.variants.find((v) => v.id === variantId) ?? null;
  const optionNames = props.optionNames ?? [];
  const groups = optionGroups(props.variants, optionNames);
  const chosen = !variant
    ? []
    : groups.length > 1
      ? variantParts(variant.label, optionNames)
      : [variant.label];

  /** Keeps the other choices when that combination exists. */
  const choose = (group: number, value: string) => {
    const partsOf = (v: Variant) =>
      groups.length > 1 ? variantParts(v.label, optionNames) : [v.label];
    const wanted = chosen.map((c, i) => (i === group ? value : c));
    const next =
      props.variants.find((v) => partsOf(v).every((p, i) => p === wanted[i])) ??
      props.variants.find((v) => partsOf(v)[group] === value);
    if (!next) return;
    setVariantId(next.id);
    setAskOption(false);
    const picture = props.variantImageIndex?.[next.id];
    if (picture !== undefined) setActive(picture);
  };

  const mustChoose = props.variants.length > 0 && !variant;
  const requestOption = () => {
    setAskOption(true);
    firstOption.current?.querySelector("input")?.focus({ preventScroll: true });
    firstOption.current?.scrollIntoView({ block: "center" });
  };

  const unitBase = variant?.priceSen ?? props.priceSen;
  const compareAt = variant?.compareAtPriceSen ?? props.compareAtPriceSen;
  const stock = variant?.stock ?? props.stock;
  const sku = variant?.sku ?? props.sku;

  const tiers = props.bulkTiers.filter((t) => t.variantId === null || t.variantId === variantId);
  const tier = [...tiers].reverse().find((t) => qty >= t.minQty);
  const unit = tier ? tier.priceSen : unitBase;

  const waHref = whatsappUrl(
    singleProductMessage({
      name: props.name,
      sku,
      variant: variant?.label ?? null,
      qty,
      unitPriceSen: unit,
      url: props.href,
    }),
  );
  const out = stock === "out";
  const line = { kind: props.kind, id: props.id, sku, variantId: variant?.id, qty };
  const trackItem = {
    id: props.id,
    sku,
    name: props.name,
    variant: variant?.label,
    priceSen: unit,
  };
  const onWhatsApp = (e: MouseEvent) => {
    if (mustChoose) {
      e.preventDefault();
      return requestOption();
    }
    track("begin_checkout", { items: [{ ...trackItem, qty }], method: "whatsapp_product" });
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Price priceSen={unitBase} compareAtPriceSen={compareAt} unit={props.priceUnit} size="lg" />
        <StockBadge stock={stock} />
      </div>
      {unitBase === null ? (
        <p className="mt-1 text-sm text-steel-600">
          Price on request: message us and we&apos;ll reply with a quote.
        </p>
      ) : null}

      {groups.map((group, g) => (
        <fieldset
          key={group.name}
          ref={g === 0 ? firstOption : undefined}
          aria-describedby={g === 0 && askOption ? `${id}-choose` : undefined}
          className="mt-6"
        >
          <legend className="text-sm font-semibold text-steel-900">{group.name}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {group.values.map((value) => (
              <label
                key={value}
                className="cursor-pointer rounded-full border border-steel-300 px-4 py-2 text-sm has-[:checked]:border-accent-700 has-[:checked]:bg-accent-50 has-[:checked]:font-semibold has-[:checked]:text-accent-800 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent-600"
              >
                <input
                  type="radio"
                  name={`${id}-option-${g}`}
                  value={value}
                  checked={value === chosen[g]}
                  onChange={() => choose(g, value)}
                  className="sr-only"
                />
                {value}
              </label>
            ))}
          </div>
          {g === 0 && askOption ? (
            <p id={`${id}-choose`} role="alert" className="mt-2 text-sm font-semibold text-red-700">
              Please choose an option first.
            </p>
          ) : null}
          {g === groups.length - 1 && publicSku(sku) ? (
            <p className="mt-2 text-xs text-steel-600">SKU {sku}</p>
          ) : null}
        </fieldset>
      ))}

      <div className="mt-6 flex items-center gap-3">
        <label htmlFor={`${id}-qty`} className="text-sm font-semibold text-steel-900">
          Quantity
        </label>
        <div className="inline-flex items-center rounded-full border border-steel-300">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="size-10 rounded-l-full text-lg hover:bg-steel-100"
          >
            −
          </button>
          <input
            id={`${id}-qty`}
            type="number"
            inputMode="numeric"
            min={1}
            max={999}
            value={qty}
            onChange={(e) => setQty(Math.min(999, Math.max(1, Number(e.target.value) || 1)))}
            className="h-10 w-14 [appearance:textfield] border-x border-steel-300 text-center text-base [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQty((q) => Math.min(999, q + 1))}
            className="size-10 rounded-r-full text-lg hover:bg-steel-100"
          >
            +
          </button>
        </div>
      </div>

      {tiers.length > 0 && unitBase !== null ? (
        <div className="mt-6">
          <p className="text-sm font-semibold text-steel-900">Clinic &amp; bulk pricing</p>
          <table className="mt-2 w-full max-w-sm text-sm">
            <thead>
              <tr className="text-left text-steel-600">
                <th className="py-1 font-medium">Quantity</th>
                <th className="py-1 font-medium">Price each</th>
              </tr>
            </thead>
            <tbody>
              <tr className={!tier ? "font-semibold text-accent-800" : undefined}>
                <td className="py-1">1+</td>
                <td className="py-1">{formatSen(unitBase)}</td>
              </tr>
              {tiers.map((t) => (
                <tr
                  key={`${t.minQty}-${t.variantId}`}
                  className={tier === t ? "font-semibold text-accent-800" : undefined}
                >
                  <td className="py-1">{t.minQty}+</td>
                  <td className="py-1">{formatSen(t.priceSen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onWhatsApp}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 font-semibold text-white hover:bg-whatsapp-hover sm:flex-1"
        >
          <WhatsAppIcon className="size-5" />
          Order on WhatsApp
        </a>
        <AddToCartButton
          line={line}
          trackItem={trackItem}
          disabled={out}
          onBlocked={mustChoose ? requestOption : undefined}
          label={out ? "Out of stock" : "Add to cart"}
          className="h-12 px-6 sm:flex-1"
        />
      </div>

      {/* Sticky bar on mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-steel-200 bg-white/95 px-4 py-3 shadow-[0_-2px_8px_rgb(0_0_0/0.06)] backdrop-blur md:hidden">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-steel-600">{props.name}</p>
            <p className="text-sm font-bold text-steel-900">
              {unit === null
                ? "Request quote"
                : `${formatSen(unit * qty)}${qty === 1 ? unitSuffix(props.priceUnit) : ""}`}
            </p>
          </div>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onWhatsApp}
            aria-label="Order on WhatsApp"
            className="inline-flex size-11 items-center justify-center rounded-full bg-whatsapp text-white"
          >
            <WhatsAppIcon className="size-5" />
          </a>
          <AddToCartButton
            line={line}
            trackItem={trackItem}
            disabled={out}
            onBlocked={mustChoose ? requestOption : undefined}
            label={out ? "Out of stock" : "Add to cart"}
            className="h-11 px-4 text-sm"
          />
        </div>
      </div>
    </>
  );
}
