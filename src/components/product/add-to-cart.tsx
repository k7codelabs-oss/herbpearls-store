"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { Price } from "@/components/product/price";
import { useCart } from "@/store/cart";
import type { CatalogVariant } from "@/lib/catalog";
import { cn, formatPrice } from "@/lib/utils";

export function AddToCart({
  productSlug,
  productName,
  image,
  variants,
}: {
  productSlug: string;
  productName: string;
  image?: string;
  variants: CatalogVariant[];
}) {
  const firstInStock = variants.find((v) => v.stock > 0) ?? variants[0];
  const [variantId, setVariantId] = useState(firstInStock.id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);
  const router = useRouter();

  const variant = variants.find((v) => v.id === variantId) ?? firstInStock;
  const soldOut = variant.stock <= 0;
  const lowStock = !soldOut && variant.stock <= 5;

  function addToCart() {
    add(
      {
        variantId: variant.id,
        productSlug,
        productName,
        variantLabel: variant.label,
        price: variant.price,
        mrp: variant.mrp,
        image,
      },
      quantity,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  function buyNow() {
    add(
      { variantId: variant.id, productSlug, productName, variantLabel: variant.label, price: variant.price, mrp: variant.mrp, image },
      quantity,
    );
    useCart.getState().close();
    router.push("/checkout");
  }

  return (
    <div className="space-y-6">
      <Price price={variant.price} mrp={variant.mrp} size="lg" />
      <p className="-mt-4 text-sm text-ink-faint">Inclusive of all taxes</p>

      {variants.length > 1 && (
        <fieldset>
          <legend className="mb-3 text-sm font-medium">
            Size: <span className="font-normal text-ink-soft">{variant.label}</span>
          </legend>
          <div className="flex flex-wrap gap-3">
            {variants.map((v) => {
              const selected = v.id === variant.id;
              const out = v.stock <= 0;
              return (
                <label
                  key={v.id}
                  className={cn(
                    "relative flex min-h-14 min-w-28 cursor-pointer flex-col justify-center rounded-2xl border px-4 py-2 transition-[border-color,background-color,box-shadow] duration-150",
                    "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-brand-strong has-[:focus-visible]:ring-offset-2",
                    selected ? "border-ink bg-brand-mist shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-line-strong hover:border-ink-faint",
                    out && "opacity-60",
                  )}
                >
                  <input
                    type="radio"
                    name="variant"
                    value={v.id}
                    checked={selected}
                    onChange={() => {
                      setVariantId(v.id);
                      setQuantity(1);
                    }}
                    className="sr-only"
                  />
                  <span className="font-medium">{v.label}</span>
                  <span className="tabular text-sm text-ink-soft">{out ? "Sold out" : formatPrice(v.price)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper value={quantity} onChange={setQuantity} max={Math.max(1, variant.stock)} label={`Quantity of ${productName}`} />
        {lowStock && <p className="text-sm font-medium text-ink">Only {variant.stock} left</p>}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button size="lg" onClick={addToCart} disabled={soldOut} aria-live="polite">
          {added ? <Check className="size-5" aria-hidden /> : <ShoppingBag className="size-5" aria-hidden />}
          {soldOut ? "Sold out" : added ? "Added to cart" : "Add to cart"}
        </Button>
        <Button size="lg" variant="outline" onClick={buyNow} disabled={soldOut}>
          Buy now
        </Button>
      </div>
    </div>
  );
}
