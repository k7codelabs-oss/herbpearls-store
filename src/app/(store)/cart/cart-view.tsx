"use client";

import { ShoppingBag } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { CartLineItem, FreeShippingMeter } from "@/components/cart/cart-lines";
import { useCartHydrated } from "@/components/cart/cart-hydration";
import { useCart, cartTotals } from "@/store/cart";
import { shippingFor } from "@/lib/site";
import { formatPrice } from "@/lib/utils";

export function CartView() {
  const hydrated = useCartHydrated();
  const lines = useCart((s) => s.lines);
  const { subtotal, savings } = cartTotals(lines);
  const shipping = shippingFor(subtotal);

  if (!hydrated) return <div className="h-64 animate-pulse rounded-[var(--radius-card)] bg-brand-mist" aria-label="Loading cart" />;

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-[var(--radius-card)] border border-line px-6 py-20 text-center">
        <ShoppingBag className="size-10 text-brand-strong" aria-hidden />
        <p className="text-2xl">Your cart is empty.</p>
        <p className="text-ink-soft">Browse the range and add something to get started.</p>
        <ButtonLink href="/shop" className="mt-2">
          Shop the range
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem]">
      <ul className="divide-y divide-line border-y border-line">
        {lines.map((l) => (
          <CartLineItem key={l.variantId} line={l} />
        ))}
      </ul>
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <FreeShippingMeter subtotal={subtotal} />
        <div className="rounded-[var(--radius-card)] border border-line p-6">
          <dl className="space-y-2 text-ink-soft">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="tabular text-ink">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd className="tabular text-ink">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-success">
                <dt>You save on MRP</dt>
                <dd className="tabular">{formatPrice(savings)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-line pt-3 text-ink">
              <dt className="font-medium">Total</dt>
              <dd className="tabular text-2xl">{formatPrice(subtotal + shipping)}</dd>
            </div>
          </dl>
          <ButtonLink href="/checkout" size="lg" className="mt-6 w-full">
            Checkout
          </ButtonLink>
          <ButtonLink href="/shop" variant="ghost" className="mt-2 w-full">
            Continue shopping
          </ButtonLink>
        </div>
      </aside>
    </div>
  );
}
