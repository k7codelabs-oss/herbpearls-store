"use client";

import { useEffect, useRef } from "react";
import { OnNavigate } from "@/components/layout/on-navigate";
import { ShoppingBag, X } from "lucide-react";
import { useCart, cartTotals } from "@/store/cart";
import { CartLineItem, FreeShippingMeter } from "@/components/cart/cart-lines";
import { ButtonLink } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

/**
 * Slide-over cart built on the native <dialog>: focus is trapped, Escape
 * closes it, and focus returns to the trigger.
 */
export function CartDrawer() {
  const ref = useRef<HTMLDialogElement>(null);
  const isOpen = useCart((s) => s.isOpen);
  const close = useCart((s) => s.close);
  const lines = useCart((s) => s.lines);
  const { count, subtotal, savings } = cartTotals(lines);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-labelledby="cart-title"
      className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-md bg-white p-0 text-ink backdrop:bg-ink/40 backdrop:backdrop-blur-[2px] open:animate-drawer-in"
    >
      <OnNavigate onChange={close} />
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 id="cart-title" className="text-xl font-normal">
            Your cart <span className="tabular text-ink-soft">({count})</span>
          </h2>
          <button
            type="button"
            onClick={close}
            className="grid size-11 place-items-center rounded-full transition-colors hover:bg-brand-mist"
            aria-label="Close cart"
          >
            <X className="size-5" aria-hidden />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="grid size-16 place-items-center rounded-full bg-brand-mist">
              <ShoppingBag className="size-7 text-brand-strong" aria-hidden />
            </div>
            <p className="text-lg">Your cart is empty.</p>
            <p className="max-w-xs text-sm text-ink-soft">Browse the range and add something to get started.</p>
            <ButtonLink href="/shop" onClick={close} className="mt-2">
              Shop the range
            </ButtonLink>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <div className="pt-5">
                <FreeShippingMeter subtotal={subtotal} />
              </div>
              <ul className="divide-y divide-line">
                {lines.map((l) => (
                  <CartLineItem key={l.variantId} line={l} onNavigate={close} />
                ))}
              </ul>
            </div>
            <footer className="space-y-4 border-t border-line px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-ink-soft">Subtotal</span>
                <span className="tabular text-xl font-medium">{formatPrice(subtotal)}</span>
              </div>
              {savings > 0 && (
                <p className="text-sm text-success">
                  You save <span className="tabular font-medium">{formatPrice(savings)}</span> on MRP.
                </p>
              )}
              <p className="text-sm text-ink-faint">Shipping is calculated at checkout.</p>
              <div className="grid gap-3">
                <ButtonLink href="/checkout" size="lg" className="w-full">
                  Checkout
                </ButtonLink>
                <ButtonLink href="/cart" variant="outline" className="w-full">
                  View cart
                </ButtonLink>
              </div>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
