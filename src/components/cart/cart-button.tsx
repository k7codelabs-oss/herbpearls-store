"use client";

import { ShoppingBag } from "lucide-react";
import { useCart, cartTotals } from "@/store/cart";
import { useCartHydrated } from "@/components/cart/cart-hydration";
import { cn } from "@/lib/utils";

export function CartButton({ className }: { className?: string }) {
  const open = useCart((s) => s.open);
  const lines = useCart((s) => s.lines);
  const hydrated = useCartHydrated();
  const count = hydrated ? cartTotals(lines).count : 0;
  return (
    <button
      type="button"
      onClick={open}
      className={cn(
        "relative grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-brand-mist",
        className,
      )}
      aria-label={count > 0 ? `Open cart, ${count} ${count === 1 ? "item" : "items"}` : "Open cart"}
    >
      <ShoppingBag className="size-[22px]" aria-hidden strokeWidth={1.75} />
      {count > 0 && (
        <span
          aria-hidden
          className="tabular absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[0.7rem] font-medium text-white ring-2 ring-white"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
