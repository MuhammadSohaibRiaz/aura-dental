"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteKit, saveKit, type KitPayload } from "@/app/admin/(portal)/kits/actions";
import { slugify } from "@/lib/admin/schemas";
import {
  btnDanger,
  btnPrimary,
  btnSecondary,
  btnSmall,
  Card,
  inputCls,
  Notice,
  textareaCls,
} from "./ui";

type Stock = "in_stock" | "low" | "preorder" | "out";
export type KitFormValues = {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: string;
  compareAtPrice: string;
  stock: Stock;
  categoryId: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: string;
  items: { productId: string; variantId: string; qty: string }[];
};

export type ProductOption = {
  id: string;
  name: string;
  sku: string;
  variants: { id: string; label: string; sku: string }[];
};

export function KitEditor({
  initial,
  products,
  categories,
}: {
  initial: KitFormValues;
  products: ProductOption[];
  categories: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [touched, setTouched] = useState(Boolean(initial.id));
  const [msg, setMsg] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof KitFormValues>(k: K, val: KitFormValues[K]) =>
    setV((x) => ({ ...x, [k]: val }));
  const byId = new Map(products.map((p) => [p.id, p]));

  const submit = () =>
    start(async () => {
      setMsg(null);
      const payload: KitPayload = {
        ...v,
        categoryId: v.categoryId || null,
        items: v.items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId || null,
          qty: i.qty,
        })),
      };
      const res = await saveKit(payload);
      if (!res.ok) return setMsg({ tone: "bad", text: res.error });
      router.replace(`/admin/kits/${res.data.id}?saved=1`);
      router.refresh();
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="space-y-5"
    >
      <Card title="Kit details">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium sm:col-span-2">
            Name *
            <input
              className={inputCls}
              required
              value={v.name}
              onChange={(e) => {
                const name = e.target.value;
                setV((x) => ({ ...x, name, slug: touched ? x.slug : slugify(name) }));
              }}
            />
          </label>
          <label className="text-sm font-medium">
            Slug *{" "}
            <span className="text-xs font-normal text-steel-500">(/kits#{v.slug || "…"})</span>
            <input
              className={inputCls}
              required
              value={v.slug}
              onChange={(e) => {
                setTouched(true);
                set("slug", e.target.value.toLowerCase());
              }}
            />
          </label>
          <label className="text-sm font-medium">
            SKU *
            <input
              className={inputCls}
              required
              value={v.sku}
              onChange={(e) => set("sku", e.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Bundle price (RM)
            <input
              className={inputCls}
              inputMode="decimal"
              placeholder="Request quote"
              value={v.price}
              onChange={(e) => set("price", e.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Compare-at (RM)
            <input
              className={inputCls}
              inputMode="decimal"
              value={v.compareAtPrice}
              onChange={(e) => set("compareAtPrice", e.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            Stock
            <select
              className={inputCls}
              value={v.stock}
              onChange={(e) => set("stock", e.target.value as Stock)}
            >
              <option value="in_stock">In stock</option>
              <option value="low">Low stock</option>
              <option value="preorder">Pre-order</option>
              <option value="out">Out of stock</option>
            </select>
          </label>
          <label className="text-sm font-medium">
            Category (for the placeholder image)
            <select
              className={inputCls}
              value={v.categoryId}
              onChange={(e) => set("categoryId", e.target.value)}
            >
              <option value="">None</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            Short description
            <input
              className={inputCls}
              value={v.shortDescription}
              onChange={(e) => set("shortDescription", e.target.value)}
            />
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            Description
            <textarea
              className={textareaCls}
              rows={5}
              value={v.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-6 text-sm">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              className="size-4 accent-accent-700"
              checked={v.isPublished}
              onChange={(e) => set("isPublished", e.target.checked)}
            />
            Published
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              className="size-4 accent-accent-700"
              checked={v.isFeatured}
              onChange={(e) => set("isFeatured", e.target.checked)}
            />
            Featured on home page
          </label>
        </div>
      </Card>

      <Card
        title="What's in the kit"
        description="Unpublished products are hidden from the kit on the site."
      >
        <div className="space-y-2">
          {v.items.map((item, i) => {
            const p = byId.get(item.productId);
            return (
              <div key={i} className="grid items-end gap-2 sm:grid-cols-[2fr_1.2fr_80px_auto]">
                <label className="text-xs font-medium text-steel-700">
                  Product
                  <select
                    className={inputCls}
                    value={item.productId}
                    onChange={(e) =>
                      set(
                        "items",
                        v.items.map((x, j) =>
                          j === i ? { ...x, productId: e.target.value, variantId: "" } : x,
                        ),
                      )
                    }
                  >
                    <option value="">Choose…</option>
                    {products.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name} ({o.sku})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-steel-700">
                  Option
                  <select
                    className={inputCls}
                    value={item.variantId}
                    disabled={!p?.variants.length}
                    onChange={(e) =>
                      set(
                        "items",
                        v.items.map((x, j) => (j === i ? { ...x, variantId: e.target.value } : x)),
                      )
                    }
                  >
                    <option value="">
                      {p?.variants.length ? "Any / not specified" : "No options"}
                    </option>
                    {p?.variants.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-steel-700">
                  Qty
                  <input
                    className={inputCls}
                    inputMode="numeric"
                    value={item.qty}
                    onChange={(e) =>
                      set(
                        "items",
                        v.items.map((x, j) => (j === i ? { ...x, qty: e.target.value } : x)),
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  className={`${btnSmall} mb-1 text-deal`}
                  onClick={() =>
                    set(
                      "items",
                      v.items.filter((_, j) => j !== i),
                    )
                  }
                >
                  Remove
                </button>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          className={`${btnSecondary} mt-3`}
          onClick={() => set("items", [...v.items, { productId: "", variantId: "", qty: "1" }])}
        >
          Add product
        </button>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={btnPrimary} disabled={pending}>
          {pending ? "Saving…" : v.id ? "Save kit" : "Create kit"}
        </button>
        {v.id ? (
          <button
            type="button"
            className={btnDanger}
            disabled={pending}
            onClick={() => {
              if (!window.confirm("Delete this kit permanently? Its photos are deleted too."))
                return;
              start(async () => {
                const res = await deleteKit(v.id!);
                if (!res.ok) return setMsg({ tone: "bad", text: res.error });
                router.replace("/admin/kits");
                router.refresh();
              });
            }}
          >
            Delete
          </button>
        ) : null}
        {msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : null}
      </div>
    </form>
  );
}
