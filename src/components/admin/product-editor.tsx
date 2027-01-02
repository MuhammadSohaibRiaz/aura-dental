"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  deleteProduct,
  duplicateProduct,
  saveProduct,
} from "@/app/admin/(portal)/products/actions";
import { siteConfig } from "@/config/site";
import { SETS_CATEGORY } from "@/lib/catalog/summary";
import { slugify, type ProductPayload } from "@/lib/admin/schemas";
import {
  btnDanger,
  btnPrimary,
  btnSecondary,
  btnSmall,
  Card,
  CharCount,
  inputCls,
  Notice,
  textareaCls,
} from "./ui";

type Stock = "in_stock" | "low" | "preorder" | "out";
type VariantRow = {
  id?: string;
  label: string;
  sku: string;
  price: string;
  compareAtPrice: string;
  stock: Stock;
};
type TierRow = { minQty: string; price: string; variantId: string };
type FaqRow = { question: string; answer: string };

export type ProductFormValues = {
  id?: string;
  name: string;
  shortName: string;
  slug: string;
  sku: string;
  pattern: string;
  categoryId: string;
  subcategoryId: string;
  price: string;
  compareAtPrice: string;
  stock: Stock;
  material: string;
  finish: string;
  size: string;
  shortDescription: string;
  description: string;
  uses: string;
  features: string;
  careInstructions: string;
  faqs: FaqRow[];
  relatedSlugs: string;
  synonyms: string;
  metaTitle: string;
  metaDescription: string;
  isFeatured: boolean;
  isDeal: boolean;
  isPublished: boolean;
  sortOrder: string;
  variants: VariantRow[];
  tiers: TierRow[];
};

export type CategoryOption = { id: string; name: string; parentId: string | null; slug: string };

const STOCK: [Stock, string][] = [
  ["in_stock", "In stock"],
  ["low", "Low stock"],
  ["preorder", "Pre-order"],
  ["out", "Out of stock"],
];

const lines = (s: string) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
const commas = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

function toPayload(v: ProductFormValues): ProductPayload {
  return {
    id: v.id,
    name: v.name,
    shortName: v.shortName,
    slug: v.slug,
    sku: v.sku,
    pattern: v.pattern,
    categoryId: v.categoryId,
    subcategoryId: v.subcategoryId || null,
    price: v.price,
    compareAtPrice: v.compareAtPrice,
    stock: v.stock,
    material: v.material,
    finish: v.finish,
    size: v.size,
    shortDescription: v.shortDescription,
    description: v.description,
    uses: lines(v.uses),
    features: lines(v.features),
    careInstructions: v.careInstructions,
    faqs: v.faqs.filter((f) => f.question.trim() || f.answer.trim()),
    relatedSlugs: commas(v.relatedSlugs),
    synonyms: commas(v.synonyms),
    metaTitle: v.metaTitle,
    metaDescription: v.metaDescription,
    isFeatured: v.isFeatured,
    isDeal: v.isDeal,
    isPublished: v.isPublished,
    sortOrder: v.sortOrder || "0",
    variants: v.variants.map((x) => ({ ...x })),
    tiers: v.tiers
      .filter((t) => t.minQty || t.price)
      .map((t) => ({ minQty: t.minQty, price: t.price, variantId: t.variantId || null })),
  } as ProductPayload;
}

export function ProductEditor({
  initial,
  categories,
  savedSlug,
}: {
  initial: ProductFormValues;
  categories: CategoryOption[];
  /** Slug currently live (to warn about URL changes). */
  savedSlug?: string;
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [message, setMessage] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const isNew = !initial.id;

  const set = <K extends keyof ProductFormValues>(k: K, value: ProductFormValues[K]) =>
    setV((x) => ({ ...x, [k]: value }));

  const tops = categories.filter((c) => c.parentId === null);
  // "Sets & Kits" can be a second category for any product.
  const subs = categories.filter(
    (c) => c.parentId === v.categoryId || (c.slug === SETS_CATEGORY && c.id !== v.categoryId),
  );
  const savedVariants = v.variants.filter((x) => x.id);

  const seoTitle = useMemo(() => {
    if (v.metaTitle.trim()) return v.metaTitle.trim();
    const t = v.shortName.trim() || v.name.trim();
    const full = `${t} | Dental Instruments Malaysia | ${siteConfig.name}`;
    return full.length <= 60 ? full : `${t} | ${siteConfig.name}`;
  }, [v.metaTitle, v.shortName, v.name]);
  const seoDescription =
    v.metaDescription.trim() ||
    `${v.shortDescription.trim() || v.name.trim()} Stock in Malaysia; order on WhatsApp for delivery across Malaysia.`;

  const submit = () => {
    setMessage(null);
    startTransition(async () => {
      const res = await saveProduct(toPayload(v));
      if (!res.ok) {
        setMessage({ tone: "bad", text: res.error });
        return;
      }
      // Reload with fresh ids (new options); the page shows the confirmation.
      router.replace(`/admin/products/${res.data.id}?saved=${v.isPublished ? "live" : "draft"}`);
      router.refresh();
    });
  };

  const label = (text: string, hint?: React.ReactNode) => (
    <span className="flex items-baseline justify-between gap-2 text-sm font-medium text-steel-800">
      <span>{text}</span>
      {hint}
    </span>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="space-y-5"
    >
      <Card title="Basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            {label("Product name *")}
            <input
              className={inputCls}
              required
              value={v.name}
              onChange={(e) => {
                const name = e.target.value;
                setV((x) => ({ ...x, name, slug: slugTouched ? x.slug : slugify(name) }));
              }}
            />
          </label>
          <label>
            {label(
              "Short name",
              <span className="text-xs text-steel-500">cards, cart, WhatsApp</span>,
            )}
            <input
              className={inputCls}
              value={v.shortName}
              onChange={(e) => set("shortName", e.target.value)}
            />
          </label>
          <label>
            {label(
              "Figure / pattern",
              <span className="text-xs text-steel-500">e.g. Fig. 18</span>,
            )}
            <input
              className={inputCls}
              value={v.pattern}
              onChange={(e) => set("pattern", e.target.value)}
            />
          </label>
          <label>
            {label("SKU / catalogue code *")}
            <input
              className={inputCls}
              required
              value={v.sku}
              onChange={(e) => set("sku", e.target.value)}
            />
          </label>
          <label>
            {label(
              "URL slug *",
              <span className="text-xs text-steel-500">/product/{v.slug || "…"}</span>,
            )}
            <input
              className={inputCls}
              required
              value={v.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value.toLowerCase());
              }}
            />
            {savedSlug && v.slug !== savedSlug ? (
              <span className="mt-1 block text-xs text-amber-700">
                The old address /product/{savedSlug} will redirect (301) to the new one.
              </span>
            ) : null}
          </label>
          <label>
            {label("Category *")}
            <select
              className={inputCls}
              required
              value={v.categoryId}
              onChange={(e) =>
                setV((x) => ({ ...x, categoryId: e.target.value, subcategoryId: "" }))
              }
            >
              <option value="">Choose…</option>
              {tops.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {label("Subcategory / also shown in")}
            <select
              className={inputCls}
              value={v.subcategoryId}
              disabled={subs.length === 0}
              onChange={(e) => set("subcategoryId", e.target.value)}
            >
              <option value="">{subs.length ? "None" : "No subcategories"}</option>
              {subs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {(
            [
              ["isPublished", "Published (visible on the site)"],
              ["isFeatured", "Featured on the home page"],
              ["isDeal", "Show in Deals"],
            ] as const
          ).map(([k, text]) => (
            <label key={k} className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={v[k]}
                onChange={(e) => set(k, e.target.checked)}
                className="size-4 accent-accent-700"
              />
              {text}
            </label>
          ))}
        </div>
      </Card>

      <Card
        title="Price & stock"
        description="Prices in RM. Leave the price empty to show “Request quote”. Compare-at price shows a strikethrough and % off."
      >
        <div className="grid gap-4 sm:grid-cols-4">
          <label>
            {label("Price (RM)")}
            <input
              className={inputCls}
              inputMode="decimal"
              value={v.price}
              onChange={(e) => set("price", e.target.value)}
              placeholder="Request quote"
            />
          </label>
          <label>
            {label("Compare-at (RM)")}
            <input
              className={inputCls}
              inputMode="decimal"
              value={v.compareAtPrice}
              onChange={(e) => set("compareAtPrice", e.target.value)}
            />
          </label>
          <label>
            {label("Stock")}
            <select
              className={inputCls}
              value={v.stock}
              onChange={(e) => set("stock", e.target.value as Stock)}
            >
              {STOCK.map(([k, t]) => (
                <option key={k} value={k}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label>
            {label("Sort order", <span className="text-xs text-steel-500">lower first</span>)}
            <input
              className={inputCls}
              inputMode="numeric"
              value={v.sortOrder}
              onChange={(e) => set("sortOrder", e.target.value)}
            />
          </label>
        </div>
      </Card>

      <Card
        title="Options (variants)"
        description="For sizes or patterns sold under one product, e.g. 15 / 18 / 20 cm. Each option has its own SKU; leave its price empty to use the product price."
      >
        {v.variants.length ? (
          <div className="space-y-3">
            {v.variants.map((row, i) => (
              <div
                key={row.id ?? `new-${i}`}
                className="grid gap-2 rounded-lg border border-steel-200 p-3 sm:grid-cols-[2fr_1.5fr_1fr_1fr_1.2fr_auto]"
              >
                {(
                  [
                    ["label", "Label *"],
                    ["sku", "SKU *"],
                    ["price", "Price"],
                    ["compareAtPrice", "Compare-at"],
                  ] as const
                ).map(([k, t]) => (
                  <label key={k} className="text-xs font-medium text-steel-700">
                    {t}
                    <input
                      className={inputCls}
                      value={row[k]}
                      onChange={(e) =>
                        set(
                          "variants",
                          v.variants.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)),
                        )
                      }
                    />
                  </label>
                ))}
                <label className="text-xs font-medium text-steel-700">
                  Stock
                  <select
                    className={inputCls}
                    value={row.stock}
                    onChange={(e) =>
                      set(
                        "variants",
                        v.variants.map((x, j) =>
                          j === i ? { ...x, stock: e.target.value as Stock } : x,
                        ),
                      )
                    }
                  >
                    {STOCK.map(([k, t]) => (
                      <option key={k} value={k}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="flex items-end gap-1">
                  <button
                    type="button"
                    className={btnSmall}
                    aria-label={`Move option ${i + 1} up`}
                    disabled={i === 0}
                    onClick={() => {
                      const list = [...v.variants];
                      [list[i - 1], list[i]] = [list[i]!, list[i - 1]!];
                      set("variants", list);
                    }}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className={`${btnSmall} text-deal`}
                    onClick={() =>
                      set(
                        "variants",
                        v.variants.filter((_, j) => j !== i),
                      )
                    }
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-steel-600">
            No options: the product is sold as a single item.
          </p>
        )}
        <button
          type="button"
          className={`${btnSecondary} mt-3`}
          onClick={() =>
            set("variants", [
              ...v.variants,
              {
                label: "",
                sku: v.sku ? `${v.sku}-` : "",
                price: "",
                compareAtPrice: "",
                stock: "in_stock",
              },
            ])
          }
        >
          Add option
        </button>
      </Card>

      <Card
        title="Clinic & bulk pricing"
        description="Price per unit from a minimum quantity. Tiers for a new option can be added after it is saved."
      >
        {v.tiers.length ? (
          <div className="space-y-2">
            {v.tiers.map((t, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_1.5fr_auto] items-end gap-2">
                <label className="text-xs font-medium text-steel-700">
                  From quantity
                  <input
                    className={inputCls}
                    inputMode="numeric"
                    value={t.minQty}
                    onChange={(e) =>
                      set(
                        "tiers",
                        v.tiers.map((x, j) => (j === i ? { ...x, minQty: e.target.value } : x)),
                      )
                    }
                  />
                </label>
                <label className="text-xs font-medium text-steel-700">
                  Price each (RM)
                  <input
                    className={inputCls}
                    inputMode="decimal"
                    value={t.price}
                    onChange={(e) =>
                      set(
                        "tiers",
                        v.tiers.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)),
                      )
                    }
                  />
                </label>
                <label className="text-xs font-medium text-steel-700">
                  Applies to
                  <select
                    className={inputCls}
                    value={t.variantId}
                    onChange={(e) =>
                      set(
                        "tiers",
                        v.tiers.map((x, j) => (j === i ? { ...x, variantId: e.target.value } : x)),
                      )
                    }
                  >
                    <option value="">All options / product</option>
                    {savedVariants.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.label}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className={`${btnSmall} text-deal`}
                  onClick={() =>
                    set(
                      "tiers",
                      v.tiers.filter((_, j) => j !== i),
                    )
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-steel-600">No bulk tiers.</p>
        )}
        <button
          type="button"
          className={`${btnSecondary} mt-3`}
          onClick={() => set("tiers", [...v.tiers, { minQty: "", price: "", variantId: "" }])}
        >
          Add tier
        </button>
      </Card>

      <Card
        title="Description & details"
        description="Write unique copy for each product. Describe the instrument, not treatment outcomes."
      >
        <div className="grid gap-4">
          <label>
            {label("Short description", <CharCount value={v.shortDescription} max={300} />)}
            <input
              className={inputCls}
              value={v.shortDescription}
              onChange={(e) => set("shortDescription", e.target.value)}
            />
          </label>
          <label>
            {label(
              "Description",
              <span
                className={`text-xs ${words(v.description) && (words(v.description) < 120 || words(v.description) > 300) ? "font-semibold text-amber-700" : "text-steel-500"}`}
              >
                {words(v.description)} words (aim 120–300)
              </span>,
            )}
            <textarea
              className={textareaCls}
              rows={8}
              value={v.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              {label("Typical uses", <span className="text-xs text-steel-500">one per line</span>)}
              <textarea
                className={textareaCls}
                rows={4}
                value={v.uses}
                onChange={(e) => set("uses", e.target.value)}
              />
            </label>
            <label>
              {label("Features", <span className="text-xs text-steel-500">one per line</span>)}
              <textarea
                className={textareaCls}
                rows={4}
                value={v.features}
                onChange={(e) => set("features", e.target.value)}
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label>
              {label("Material", <span className="text-xs text-steel-500">only if confirmed</span>)}
              <input
                className={inputCls}
                value={v.material}
                onChange={(e) => set("material", e.target.value)}
              />
            </label>
            <label>
              {label("Finish")}
              <input
                className={inputCls}
                value={v.finish}
                onChange={(e) => set("finish", e.target.value)}
              />
            </label>
            <label>
              {label("Size / length")}
              <input
                className={inputCls}
                value={v.size}
                onChange={(e) => set("size", e.target.value)}
              />
            </label>
          </div>
          <label>
            {label("Care & sterilisation")}
            <textarea
              className={textareaCls}
              rows={3}
              value={v.careInstructions}
              onChange={(e) => set("careInstructions", e.target.value)}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              {label(
                "Search synonyms",
                <span className="text-xs text-steel-500">comma separated</span>,
              )}
              <input
                className={inputCls}
                value={v.synonyms}
                onChange={(e) => set("synonyms", e.target.value)}
                placeholder="fig 18 forceps, upper molar forceps"
              />
            </label>
            <label>
              {label(
                "Related products",
                <span className="text-xs text-steel-500">slugs, comma separated</span>,
              )}
              <input
                className={inputCls}
                value={v.relatedSlugs}
                onChange={(e) => set("relatedSlugs", e.target.value)}
              />
            </label>
          </div>
        </div>
      </Card>

      <Card
        title="FAQs"
        description="Only genuine questions customers ask. They are shown on the page and used for search results."
      >
        {v.faqs.map((f, i) => (
          <div key={i} className="mb-3 grid gap-2 rounded-lg border border-steel-200 p-3">
            <input
              className={inputCls}
              placeholder="Question"
              value={f.question}
              onChange={(e) =>
                set(
                  "faqs",
                  v.faqs.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)),
                )
              }
            />
            <textarea
              className={textareaCls}
              rows={2}
              placeholder="Answer"
              value={f.answer}
              onChange={(e) =>
                set(
                  "faqs",
                  v.faqs.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)),
                )
              }
            />
            <button
              type="button"
              className={`${btnSmall} justify-self-start text-deal`}
              onClick={() =>
                set(
                  "faqs",
                  v.faqs.filter((_, j) => j !== i),
                )
              }
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className={btnSecondary}
          onClick={() => set("faqs", [...v.faqs, { question: "", answer: "" }])}
        >
          Add FAQ
        </button>
      </Card>

      <Card
        title="Search engine listing"
        description="Leave empty to use automatic text. Titles over 60 characters and descriptions outside 140–160 are cut off by Google."
      >
        <div className="grid gap-4">
          <label>
            {label("Meta title", <CharCount value={v.metaTitle} max={60} />)}
            <input
              className={inputCls}
              value={v.metaTitle}
              onChange={(e) => set("metaTitle", e.target.value)}
              placeholder={seoTitle}
            />
          </label>
          <label>
            {label("Meta description", <CharCount value={v.metaDescription} min={140} max={160} />)}
            <textarea
              className={textareaCls}
              rows={2}
              value={v.metaDescription}
              onChange={(e) => set("metaDescription", e.target.value)}
              placeholder={seoDescription}
            />
          </label>
          <div
            aria-label="Google preview"
            className="rounded-lg border border-steel-200 bg-white p-4"
          >
            <p className="text-xs text-steel-500">Google preview</p>
            <p className="mt-1 truncate text-xs text-steel-600">
              {siteConfig.domain} › product › {v.slug || "…"}
            </p>
            <p className="mt-0.5 truncate text-lg text-[#1a0dab]">{seoTitle}</p>
            <p className="line-clamp-2 text-sm text-steel-700">{seoDescription}</p>
          </div>
        </div>
      </Card>

      <div className="sticky bottom-0 z-10 -mx-3 flex flex-wrap items-center gap-3 border-t border-steel-200 bg-white/95 px-3 py-3 backdrop-blur sm:mx-0 sm:rounded-[var(--radius-card)] sm:border">
        <button type="submit" disabled={pending} className={btnPrimary}>
          {pending ? "Saving…" : isNew ? "Create product" : "Save changes"}
        </button>
        {!isNew && savedSlug ? (
          <Link href={`/product/${savedSlug}`} target="_blank" className={btnSecondary}>
            View on site ↗
          </Link>
        ) : null}
        {!isNew ? (
          <>
            <button
              type="button"
              disabled={pending}
              className={btnSecondary}
              onClick={() =>
                startTransition(async () => {
                  const res = await duplicateProduct(initial.id!);
                  if (res.ok) router.push(`/admin/products/${res.data.id}`);
                  else setMessage({ tone: "bad", text: res.error });
                })
              }
            >
              Duplicate
            </button>
            <button
              type="button"
              disabled={pending}
              className={btnDanger}
              onClick={() => {
                if (
                  !window.confirm(
                    "Delete this product permanently? Its photos are deleted too. This cannot be undone. (To hide it instead, untick Published.)",
                  )
                )
                  return;
                startTransition(async () => {
                  const res = await deleteProduct(initial.id!);
                  if (res.ok) router.replace("/admin/products?deleted=1");
                  else setMessage({ tone: "bad", text: res.error });
                });
              }}
            >
              Delete
            </button>
          </>
        ) : null}
        {message ? (
          <div className="w-full sm:w-auto">
            <Notice tone={message.tone}>{message.text}</Notice>
          </div>
        ) : null}
      </div>
    </form>
  );
}
