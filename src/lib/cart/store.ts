"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { emptyCustomer, type CustomerDraft } from "./customer-fields";

/**
 * Enquiry cart. Lines hold identifiers + quantity only; names and prices are
 * resolved from server catalogue data when the cart renders. That keeps prices
 * authoritative and lets a payment gateway (Phase 7) reuse the same cart.
 *
 * Phase 1: store skeleton for the header badge. Phase 4 adds the cart UI.
 */
export type CartLine = {
  kind: "product" | "kit";
  id: string;
  sku: string;
  variantId?: string;
  qty: number;
};

type CartState = {
  lines: CartLine[];
  /** Order form details, kept on this device only so repeat orders are quick. */
  customer: CustomerDraft;
  /** True once localStorage has been read (avoids flashing an empty cart). */
  hydrated: boolean;
  /** Bumped on every add; drives the "Added to cart" toast. */
  lastAddedAt: number;
  add: (line: CartLine) => void;
  setCustomer: (patch: Partial<CustomerDraft>) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

export const lineKey = (l: Pick<CartLine, "kind" | "id" | "variantId">) =>
  `${l.kind}:${l.id}:${l.variantId ?? ""}`;

/** localStorage that never throws (Safari private mode, quota, disabled storage). */
const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      /* ignore */
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      /* ignore */
    }
  },
};

const MAX_QTY = 999;
const clampQty = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.floor(n) || 1));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      customer: emptyCustomer,
      hydrated: false,
      lastAddedAt: 0,
      setCustomer: (patch) => set((s) => ({ customer: { ...s.customer, ...patch } })),
      add: (line) =>
        set((s) => {
          const key = lineKey(line);
          const lastAddedAt = Date.now();
          const existing = s.lines.find((l) => lineKey(l) === key);
          if (existing) {
            return {
              lastAddedAt,
              lines: s.lines.map((l) =>
                lineKey(l) === key ? { ...l, qty: clampQty(l.qty + line.qty) } : l,
              ),
            };
          }
          return { lastAddedAt, lines: [...s.lines, { ...line, qty: clampQty(line.qty) }] };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          lines: s.lines.map((l) => (lineKey(l) === key ? { ...l, qty: clampQty(qty) } : l)),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => lineKey(l) !== key) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "aura9-cart",
      version: 2,
      storage: createJSONStorage(() => safeLocalStorage),
      skipHydration: true,
      partialize: (s) => ({ lines: s.lines, customer: s.customer }),
      // v1 stored lines only.
      migrate: (persisted, version) => {
        const p = (persisted ?? {}) as Partial<CartState>;
        return version < 2 ? { lines: p.lines ?? [], customer: emptyCustomer } : p;
      },
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<CartState>;
        return {
          ...current,
          lines: Array.isArray(p.lines) ? p.lines : current.lines,
          customer: { ...emptyCustomer, ...(p.customer ?? {}) },
          hydrated: true,
        };
      },
      onRehydrateStorage: () => () => useCart.setState({ hydrated: true }),
    },
  ),
);

export const selectItemCount = (s: CartState) => s.lines.reduce((n, l) => n + l.qty, 0);
