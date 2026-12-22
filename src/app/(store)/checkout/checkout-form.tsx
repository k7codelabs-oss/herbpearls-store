"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Banknote, CreditCard, Loader2, Lock, ShoppingBag } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Select, Textarea, fieldAria } from "@/components/ui/form";
import { ProductVisual } from "@/components/product/product-visual";
import { useCart, cartTotals } from "@/store/cart";
import { useCartHydrated } from "@/components/cart/cart-hydration";
import { addressSchema, type AddressField, type FieldErrors } from "@/lib/checkout-schema";
import { INDIAN_STATES, commerce, shippingFor } from "@/lib/site";
import { cn, formatPrice } from "@/lib/utils";
import { placeOrder, verifyPayment, type PaymentRequest } from "./actions";

type Address = Record<AddressField, string>;
const EMPTY: Address = {
  customerName: "",
  email: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
  notes: "",
};
const SAVED_KEY = "hp-address-v1";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
  }
}

function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function CheckoutForm({ razorpayEnabled }: { razorpayEnabled: boolean }) {
  const router = useRouter();
  const hydrated = useCartHydrated();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const { subtotal, savings } = cartTotals(lines);
  const shipping = shippingFor(subtotal);

  // Prefill from a previous order on this device (avoids redundant entry). The form
  // only renders after the cart hydrates on the client, so this can't mismatch SSR.
  const [address, setAddress] = useState<Address>(() => {
    if (typeof window === "undefined") return EMPTY;
    try {
      const saved = localStorage.getItem(SAVED_KEY);
      return saved ? { ...EMPTY, ...JSON.parse(saved), notes: "" } : EMPTY;
    } catch {
      return EMPTY;
    }
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [method, setMethod] = useState<"COD" | "RAZORPAY">(commerce.codEnabled ? "COD" : "RAZORPAY");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [retry, setRetry] = useState<{ orderNumber: string; payment: PaymentRequest } | null>(null);
  const [rememberMe, setRememberMe] = useState(true);
  const messageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (message) messageRef.current?.focus();
  }, [message]);

  function update(field: AddressField, value: string) {
    setAddress((a) => ({ ...a, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function validateField(field: AddressField) {
    const r = addressSchema.shape[field].safeParse(address[field]);
    setErrors((e) => ({ ...e, [field]: r.success ? undefined : r.error.issues[0]?.message }));
  }

  function finish(orderNumber: string) {
    if (rememberMe) {
      localStorage.setItem(SAVED_KEY, JSON.stringify({ ...address, notes: undefined }));
    } else {
      localStorage.removeItem(SAVED_KEY);
    }
    clear();
    router.push(`/order/${orderNumber}`);
  }

  async function pay(orderNumber: string, payment: PaymentRequest) {
    const loaded = await loadRazorpay();
    if (!loaded || !window.Razorpay) {
      setMessage("The payment window couldn't load. Check your connection and try again.");
      setRetry({ orderNumber, payment });
      setPending(false);
      return;
    }
    const rzp = new window.Razorpay({
      key: payment.keyId,
      order_id: payment.razorpayOrderId,
      amount: payment.amount,
      currency: payment.currency,
      name: payment.name,
      description: payment.description,
      image: `${window.location.origin}/icon.png`,
      prefill: payment.prefill,
      notes: { orderNumber },
      theme: { color: "#0099C1" },
      handler: async (res: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        setPending(true);
        const v = await verifyPayment(res);
        if (v.ok) finish(v.orderNumber);
        else {
          setMessage(v.message);
          setPending(false);
        }
      },
      modal: {
        ondismiss: () => {
          setMessage(`Payment wasn't completed. Your order ${orderNumber} is saved, so you can try again.`);
          setRetry({ orderNumber, payment });
          setPending(false);
        },
      },
    });
    rzp.on("payment.failed", () => {
      setMessage("The payment failed. No money was taken. Please try again or use another method.");
    });
    rzp.open();
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const check = addressSchema.safeParse(address);
    if (!check.success) {
      const next: FieldErrors = {};
      for (const i of check.error.issues) {
        const k = i.path[0] as AddressField;
        if (!next[k]) next[k] = i.message;
      }
      setErrors(next);
      const first = Object.keys(next)[0];
      document.getElementById(`co-${first}`)?.focus();
      return;
    }
    setPending(true);
    try {
      const res = await placeOrder({
        ...address,
        state: address.state as (typeof INDIAN_STATES)[number],
        paymentMethod: method,
        items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
      });
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        setMessage(res.message);
        setPending(false);
        return;
      }
      if (res.payment) await pay(res.orderNumber, res.payment);
      else finish(res.orderNumber);
    } catch {
      setMessage("Something went wrong placing your order. Please try again.");
      setPending(false);
    }
  }

  if (!hydrated) {
    return <div className="h-96 animate-pulse rounded-[var(--radius-card)] bg-brand-mist" aria-label="Loading checkout" />;
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-[var(--radius-card)] border border-line px-6 py-20 text-center">
        <ShoppingBag className="size-10 text-brand-strong" aria-hidden />
        <p className="text-2xl">Your cart is empty.</p>
        <ButtonLink href="/shop">Shop the range</ButtonLink>
      </div>
    );
  }

  const f = (field: AddressField) => ({
    ...fieldAria(`co-${field}`, errors[field]),
    name: field,
    value: address[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => update(field, e.target.value),
    onBlur: () => address[field] && validateField(field),
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
      <div className="space-y-10">
        {message && (
          <div
            ref={messageRef}
            tabIndex={-1}
            role="alert"
            className="rounded-2xl border border-danger/30 bg-danger-soft px-5 py-4 text-ink"
          >
            <p>{message}</p>
            {retry && (
              <Button
                className="mt-3"
                size="sm"
                onClick={() => {
                  setPending(true);
                  setMessage(null);
                  void pay(retry.orderNumber, retry.payment);
                }}
              >
                Try payment again
              </Button>
            )}
          </div>
        )}

        <fieldset className="space-y-5" disabled={pending}>
          <legend className="mb-5 text-2xl">Contact</legend>
          <Field id="co-customerName" label="Full name" error={errors.customerName}>
            <Input {...f("customerName")} autoComplete="name" required />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="co-phone" label="Mobile number" hint="For delivery updates" error={errors.phone}>
              <Input {...f("phone")} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98XXXXXXXX" required />
            </Field>
            <Field id="co-email" label="Email" hint="We'll send your receipt here" error={errors.email}>
              <Input {...f("email")} type="email" autoComplete="email" required />
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-5" disabled={pending}>
          <legend className="mb-5 text-2xl">Delivery address</legend>
          <Field id="co-addressLine1" label="House number and street" error={errors.addressLine1}>
            <Input {...f("addressLine1")} autoComplete="address-line1" required />
          </Field>
          <Field id="co-addressLine2" label="Area, landmark" optional error={errors.addressLine2}>
            <Input {...f("addressLine2")} autoComplete="address-line2" />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field id="co-city" label="Town or city" error={errors.city}>
              <Input {...f("city")} autoComplete="address-level2" required />
            </Field>
            <Field id="co-state" label="State" error={errors.state}>
              <Select {...f("state")} autoComplete="address-level1" required>
                <option value="">Choose…</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="co-pincode" label="Pincode" error={errors.pincode}>
              <Input {...f("pincode")} inputMode="numeric" autoComplete="postal-code" maxLength={6} required />
            </Field>
          </div>
          <Field id="co-notes" label="Delivery notes" optional error={errors.notes}>
            <Textarea {...f("notes")} rows={2} placeholder="e.g. call before delivery" />
          </Field>
          <label className="flex min-h-11 items-center gap-3 text-sm text-ink-soft">
            <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="size-5 accent-[var(--color-ink)]" />
            Save these details on this device for next time
          </label>
        </fieldset>

        <fieldset disabled={pending}>
          <legend className="mb-5 text-2xl">Payment</legend>
          <div className="grid gap-3">
            {razorpayEnabled && (
              <PaymentOption
                value="RAZORPAY"
                checked={method === "RAZORPAY"}
                onChange={() => setMethod("RAZORPAY")}
                icon={<CreditCard className="size-6 text-brand-strong" aria-hidden />}
                title="Pay online"
                body="UPI, cards, netbanking and wallets, secured by Razorpay."
              />
            )}
            {commerce.codEnabled && (
              <PaymentOption
                value="COD"
                checked={method === "COD"}
                onChange={() => setMethod("COD")}
                icon={<Banknote className="size-6 text-brand-strong" aria-hidden />}
                title="Cash on delivery"
                body="Pay in cash or UPI when your order arrives."
              />
            )}
          </div>
          {!razorpayEnabled && <p className="mt-3 text-sm text-ink-faint">Online payment is coming soon.</p>}
        </fieldset>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start" aria-labelledby="summary-title">
        <div className="rounded-[var(--radius-card)] border border-line bg-white p-6">
          <h2 id="summary-title" className="text-2xl">
            Order summary
          </h2>
          <ul className="mt-5 divide-y divide-line">
            {lines.map((l) => (
              <li key={l.variantId} className="flex items-center gap-4 py-3">
                <div className="relative w-16 shrink-0 overflow-hidden rounded-xl">
                  <ProductVisual uid={`sum-${l.variantId}`} name={l.productName} images={l.image ? [l.image] : []} sizeLabel={l.variantLabel} sizes="64px" />
                  <span className="tabular absolute -top-0 -right-0 grid size-6 place-items-center rounded-bl-xl bg-ink text-xs text-white">{l.quantity}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{l.productName}</p>
                  <p className="text-sm text-ink-soft">{l.variantLabel}</p>
                </div>
                <p className="tabular">{formatPrice(l.price * l.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-ink-soft">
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
          <p className="mt-1 text-right text-xs text-ink-faint">Inclusive of all taxes</p>
          <Button type="submit" size="lg" className="mt-6 w-full" disabled={pending}>
            {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Lock className="size-4" aria-hidden />}
            {pending ? "Placing order…" : method === "COD" ? "Place order" : `Pay ${formatPrice(subtotal + shipping)}`}
          </Button>
          <p className="mt-4 text-center text-xs leading-relaxed text-ink-faint">
            By placing your order you agree to our{" "}
            <Link href="/policies/terms" className="underline underline-offset-2 hover:text-ink">
              terms
            </Link>{" "}
            and{" "}
            <Link href="/policies/privacy" className="underline underline-offset-2 hover:text-ink">
              privacy policy
            </Link>
            .
          </p>
        </div>
      </aside>
    </form>
  );
}

function PaymentOption({
  value,
  checked,
  onChange,
  icon,
  title,
  body,
}: {
  value: string;
  checked: boolean;
  onChange: () => void;
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-4 rounded-2xl border p-5 transition-[border-color,background-color,box-shadow] duration-150",
        "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-brand-strong has-[:focus-visible]:ring-offset-2",
        checked ? "border-ink bg-brand-mist shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-line-strong hover:border-ink-faint",
      )}
    >
      <input type="radio" name="paymentMethod" value={value} checked={checked} onChange={onChange} className="mt-1 size-5 accent-[var(--color-ink)]" />
      <span className="flex-1">
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-ink-soft">{body}</span>
      </span>
      {icon}
    </label>
  );
}
