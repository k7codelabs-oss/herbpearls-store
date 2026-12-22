import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { isRazorpayEnabled } from "@/lib/razorpay";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="container-page py-12 md:py-16">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <p className="eyebrow">Checkout</p>
          <h1 className="text-4xl sm:text-5xl">Almost there.</h1>
        </div>
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          <Lock className="size-4" aria-hidden /> Secure checkout
        </p>
      </header>
      <CheckoutForm razorpayEnabled={isRazorpayEnabled()} />
    </div>
  );
}
