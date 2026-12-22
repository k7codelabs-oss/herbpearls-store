"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { commerce } from "@/lib/site";

/**
 * Client cart. Prices here are for display only: the server re-reads every
 * price and stock level from the database when the order is placed.
 */
export type CartLine = {
  variantId: string;
  productSlug: string;
  productName: string;
  variantLabel: string;
  price: number; // paise
  mrp: number; // paise
  image?: string;
  quantity: number;
};

type CartState = {
  lines: CartLine[];
  isOpen: boolean;
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  /** Replace prices/labels with fresh server values after checkout validation. */
  sync: (lines: CartLine[]) => void;
  open: () => void;
  close: () => void;
};

const clamp = (n: number) => Math.max(1, Math.min(commerce.maxQuantityPerItem, Math.floor(n)));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      add: (line, quantity = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.variantId === line.variantId);
          const lines = existing
            ? s.lines.map((l) =>
                l.variantId === line.variantId ? { ...l, ...line, quantity: clamp(l.quantity + quantity) } : l,
              )
            : [...s.lines, { ...line, quantity: clamp(quantity) }];
          return { lines, isOpen: true };
        }),
      setQuantity: (variantId, quantity) =>
        set((s) => ({
          lines: s.lines.map((l) => (l.variantId === variantId ? { ...l, quantity: clamp(quantity) } : l)),
        })),
      remove: (variantId) => set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      clear: () => set({ lines: [] }),
      sync: (lines) => set({ lines }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "hp-cart-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
      skipHydration: true,
    },
  ),
);

export function cartTotals(lines: CartLine[]) {
  const count = lines.reduce((n, l) => n + l.quantity, 0);
  const subtotal = lines.reduce((n, l) => n + l.price * l.quantity, 0);
  const mrpTotal = lines.reduce((n, l) => n + Math.max(l.mrp, l.price) * l.quantity, 0);
  return { count, subtotal, savings: mrpTotal - subtotal };
}
