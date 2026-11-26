"use client";

import { useId, useMemo, useState } from "react";
import type { ProductSummary } from "@/lib/catalog/types";
import { ProductCard } from "./product-card";

const PAGE_SIZE = 24;

type Sort = "featured" | "name" | "price-asc" | "price-desc";

const SORTS: { value: Sort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "name", label: "Name (A–Z)" },
  { value: "price-asc", label: "Price (low to high)" },
  { value: "price-desc", label: "Price (high to low)" },
];

/**
 * Category grid with sort, filters and "Show more". Every product is in the
 * server-rendered HTML (crawlable links); items past the visible count are
 * rendered with `hidden`. Filters and sorting are client-side only, so the
 * category URL stays clean and canonical.
 */
export function CategoryBrowser({ products }: { products: ProductSummary[] }) {
  const id = useId();
  const [sort, setSort] = useState<Sort>("featured");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [pricedOnly, setPricedOnly] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const list = useMemo(() => {
    let out = products.filter(
      (p) =>
        (!inStockOnly || p.stock === "in_stock" || p.stock === "low") &&
        (!pricedOnly || p.priceSen !== null),
    );
    const price = (p: ProductSummary, dir: 1 | -1) =>
      p.priceSen === null ? Number.POSITIVE_INFINITY : p.priceSen * dir;
    out = [...out].sort((a, b) => {
      switch (sort) {
        case "name":
          return a.name.localeCompare(b.name);
        case "price-asc":
          return price(a, 1) - price(b, 1);
        case "price-desc":
          return price(a, -1) - price(b, -1);
        default:
          return a.sortOrder - b.sortOrder || a.name.localeCompare(b.name);
      }
    });
    return out;
  }, [products, sort, inStockOnly, pricedOnly]);

  const hasPrices = products.some((p) => p.priceSen !== null);
  const remaining = Math.max(0, list.length - visible);

  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="sr-only">
        Products
      </h2>
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-steel-200 py-3">
        <p className="text-sm text-steel-600" aria-live="polite">
          {list.length} {list.length === 1 ? "product" : "products"}
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => {
                setInStockOnly(e.target.checked);
                setVisible(PAGE_SIZE);
              }}
              className="size-4 accent-accent-700"
            />
            In stock
          </label>
          {hasPrices ? (
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={pricedOnly}
                onChange={(e) => {
                  setPricedOnly(e.target.checked);
                  setVisible(PAGE_SIZE);
                }}
                className="size-4 accent-accent-700"
              />
              With price
            </label>
          ) : null}
          <label className="inline-flex items-center gap-2">
            <span>Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-9 rounded-full border border-steel-300 bg-white px-3 text-sm"
            >
              {SORTS.filter((s) => hasPrices || !s.value.startsWith("price")).map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {list.length === 0 ? (
        <p className="py-10 text-steel-600">No products match these filters.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {list.map((p, i) => (
            <li key={p.id} hidden={i >= visible}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      )}

      {remaining > 0 ? (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="inline-flex h-11 items-center rounded-full border border-steel-300 px-6 text-sm font-semibold text-steel-800 hover:border-accent-700 hover:text-accent-800"
          >
            Show more ({remaining} more)
          </button>
        </div>
      ) : null}
    </section>
  );
}
