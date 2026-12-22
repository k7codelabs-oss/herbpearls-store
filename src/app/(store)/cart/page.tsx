import type { Metadata } from "next";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="container-page py-12 md:py-16">
      <header className="mb-8 space-y-3">
        <p className="eyebrow">Cart</p>
        <h1 className="text-4xl sm:text-5xl">Your cart</h1>
      </header>
      <CartView />
    </div>
  );
}
