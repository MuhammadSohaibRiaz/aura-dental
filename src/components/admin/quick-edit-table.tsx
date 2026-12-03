"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { bulkUpdateProducts } from "@/app/admin/(portal)/quick-edit/actions";
import { btnPrimary, inputCls, Notice } from "./ui";

type Stock = "in_stock" | "low" | "preorder" | "out";
export type QuickRow = {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: string;
  compareAtPrice: string;
  stock: Stock;
  isPublished: boolean;
};

const cell =
  "h-9 w-full rounded-md border border-steel-300 bg-white px-2 text-sm focus:border-accent-600 focus:outline-none";

export function QuickEditTable({ rows }: { rows: QuickRow[] }) {
  const [data, setData] = useState(rows);
  const [base, setBase] = useState(rows);
  const [filter, setFilter] = useState("");
  const [msg, setMsg] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [pending, start] = useTransition();

  const changed = useMemo(() => {
    const before = new Map(base.map((r) => [r.id, JSON.stringify(r)]));
    return data.filter((r) => before.get(r.id) !== JSON.stringify(r));
  }, [data, base]);

  const visible = data.filter((r) =>
    `${r.name} ${r.sku} ${r.category}`.toLowerCase().includes(filter.trim().toLowerCase()),
  );
  const update = (id: string, patch: Partial<QuickRow>) =>
    setData((d) => d.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <input
          aria-label="Filter products"
          placeholder="Filter by name, SKU or category"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className={`${inputCls} mt-0 max-w-sm`}
        />
        <button
          type="button"
          disabled={!changed.length || pending}
          className={btnPrimary}
          onClick={() =>
            start(async () => {
              setMsg(null);
              const res = await bulkUpdateProducts(
                changed.map(({ id, price, compareAtPrice, stock, isPublished }) => ({
                  id,
                  price,
                  compareAtPrice,
                  stock,
                  isPublished,
                })),
              );
              if (!res.ok) return setMsg({ tone: "bad", text: res.error });
              setBase(data);
              setMsg({
                tone: "good",
                text: `Saved ${res.data.updated} product(s). The site is updated.`,
              });
            })
          }
        >
          {pending
            ? "Saving…"
            : changed.length
              ? `Save ${changed.length} change${changed.length === 1 ? "" : "s"}`
              : "No changes"}
        </button>
        {msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : null}
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-steel-200 bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-steel-50 text-left text-xs text-steel-600">
            <tr>
              <th className="px-3 py-2 font-medium">Product</th>
              <th className="w-28 px-2 py-2 font-medium">Price (RM)</th>
              <th className="w-28 px-2 py-2 font-medium">Compare-at</th>
              <th className="w-36 px-2 py-2 font-medium">Stock</th>
              <th className="w-20 px-2 py-2 font-medium">Live</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-steel-100">
            {visible.map((r) => {
              const dirty = changed.some((c) => c.id === r.id);
              return (
                <tr key={r.id} className={dirty ? "bg-amber-50" : undefined}>
                  <td className="px-3 py-1.5">
                    <Link
                      href={`/admin/products/${r.id}`}
                      className="font-medium hover:text-accent-700 hover:underline"
                    >
                      {r.name}
                    </Link>
                    <div className="text-xs text-steel-500">
                      {r.sku} · {r.category}
                    </div>
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      aria-label={`Price of ${r.name}`}
                      inputMode="decimal"
                      className={cell}
                      value={r.price}
                      placeholder="Quote"
                      onChange={(e) => update(r.id, { price: e.target.value })}
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      aria-label={`Compare-at price of ${r.name}`}
                      inputMode="decimal"
                      className={cell}
                      value={r.compareAtPrice}
                      onChange={(e) => update(r.id, { compareAtPrice: e.target.value })}
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <select
                      aria-label={`Stock of ${r.name}`}
                      className={cell}
                      value={r.stock}
                      onChange={(e) => update(r.id, { stock: e.target.value as Stock })}
                    >
                      <option value="in_stock">In stock</option>
                      <option value="low">Low</option>
                      <option value="preorder">Pre-order</option>
                      <option value="out">Out</option>
                    </select>
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    <input
                      aria-label={`${r.name} is live`}
                      type="checkbox"
                      className="size-4 accent-accent-700"
                      checked={r.isPublished}
                      onChange={(e) => update(r.id, { isPublished: e.target.checked })}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-steel-600">
        Options (variants) and bulk tiers are edited on each product&apos;s page.
      </p>
    </div>
  );
}
