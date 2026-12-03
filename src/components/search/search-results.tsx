"use client";

import Fuse from "fuse.js";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product/product-card";
import { WhatsAppButtonClient as WhatsAppButton } from "@/components/ui/whatsapp-button-client";
import type { ProductSummary } from "@/lib/catalog/types";

export type SearchDoc = ProductSummary & { categoryName: string };

const MAX_RESULTS = 48;

/** Fuzzy search over names, SKUs, figure numbers and synonyms. */
export function SearchResults({ docs }: { docs: SearchDoc[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const q = (params.get("q") ?? "").trim();
  const [draft, setDraft] = useState(q);
  const [lastQ, setLastQ] = useState(q);
  if (q !== lastQ) {
    setLastQ(q);
    setDraft(q);
  }

  const fuse = useMemo(
    () =>
      new Fuse(docs, {
        keys: [
          { name: "name", weight: 3 },
          { name: "sku", weight: 3 },
          { name: "pattern", weight: 2.5 },
          { name: "synonyms", weight: 2 },
          { name: "categoryName", weight: 1 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
        minMatchCharLength: 2,
      }),
    [docs],
  );

  // "fig 18" should match "Fig. 18": normalise punctuation before searching.
  const results = useMemo(
    () =>
      q.length >= 2
        ? fuse
            .search(q.replace(/[.\-/]/g, " ").replace(/\s+/g, " "))
            .slice(0, MAX_RESULTS)
            .map((r) => r.item)
        : [],
    [fuse, q],
  );

  return (
    <div>
      <form
        role="search"
        className="flex max-w-xl gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          router.replace(`/search?q=${encodeURIComponent(draft.trim())}`);
        }}
      >
        <label htmlFor="search-page-input" className="sr-only">
          Search instruments
        </label>
        <input
          id="search-page-input"
          type="search"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Name, figure number or SKU"
          className="h-12 flex-1 rounded-full border border-steel-300 px-5 text-base focus:border-accent-600 focus:outline-none"
        />
        <button
          type="submit"
          className="h-12 rounded-full bg-accent-700 px-6 font-semibold text-white hover:bg-accent-800"
        >
          Search
        </button>
      </form>

      {q.length >= 2 ? (
        <p className="mt-6 text-steel-600" aria-live="polite">
          {results.length} {results.length === 1 ? "result" : "results"} for &ldquo;{q}&rdquo;
        </p>
      ) : (
        <p className="mt-6 text-steel-600">Type at least two characters.</p>
      )}

      {results.length ? (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {results.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ) : q.length >= 2 ? (
        <div className="mt-6 rounded-[var(--radius-card)] border border-dashed border-steel-300 bg-steel-50 p-6">
          <p className="font-semibold text-steel-900">No match on the website yet.</p>
          <p className="mt-1 text-steel-600">
            Our full catalogue is larger than what&apos;s online. Send us the name or figure number
            and we&apos;ll check.
          </p>
          <WhatsAppButton
            className="mt-4"
            label="Ask on WhatsApp"
            message={`Hi, do you have this instrument: ${q}?`}
          />
        </div>
      ) : null}
    </div>
  );
}
