"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { ProductVisual } from "@/components/product/product-visual";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { useCart, type CartLine } from "@/store/cart";
import { commerce, shippingFor } from "@/lib/site";
import { formatPrice } from "@/lib/utils";

export function CartLineItem({ line, onNavigate }: { line: CartLine; onNavigate?: () => void }) {
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  return (
    <li className="flex gap-4 py-5">
      <Link
        href={`/products/${line.productSlug}`}
        onClick={onNavigate}
        className="block w-20 shrink-0 overflow-hidden rounded-xl sm:w-24"
        tabIndex={-1}
        aria-hidden
      >
        <ProductVisual uid={`line-${line.variantId}`} name={line.productName} images={line.image ? [line.image] : []} sizeLabel={line.variantLabel} sizes="96px" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/products/${line.productSlug}`} onClick={onNavigate} className="font-medium text-ink hover:text-brand-strong">
              {line.productName}
            </Link>
            <p className="text-sm text-ink-soft">{line.variantLabel}</p>
          </div>
          <p className="tabular shrink-0 font-medium">{formatPrice(line.price * line.quantity)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <QuantityStepper
            size="sm"
            value={line.quantity}
            onChange={(n) => setQuantity(line.variantId, n)}
            label={`Quantity of ${line.productName} ${line.variantLabel}`}
          />
          <button
            type="button"
            onClick={() => remove(line.variantId)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-ink-soft transition-colors hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="size-4" aria-hidden />
            Remove
            <span className="sr-only">
              {line.productName} {line.variantLabel}
            </span>
          </button>
        </div>
      </div>
    </li>
  );
}

/** Progress toward free shipping; announces changes politely. */
export function FreeShippingMeter({ subtotal }: { subtotal: number }) {
  const remaining = commerce.freeShippingThreshold - subtotal;
  const pct = Math.min(100, Math.round((subtotal / commerce.freeShippingThreshold) * 100));
  const free = shippingFor(subtotal) === 0 && subtotal > 0;
  return (
    <div className="rounded-2xl bg-brand-mist px-4 py-3">
      <p className="text-sm text-ink" aria-live="polite">
        {free ? (
          <>
            <span className="font-medium">Free shipping</span> unlocked on this order.
          </>
        ) : (
          <>
            Add <span className="tabular font-medium">{formatPrice(remaining)}</span> more for free shipping.
          </>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white" aria-hidden>
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand to-brand-deep transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
