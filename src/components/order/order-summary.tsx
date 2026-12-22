import { Check, Circle, XCircle } from "lucide-react";
import type { PublicOrder } from "@/lib/orders";
import { PAYMENT_LABEL, STATUS_FLOW, STATUS_LABEL } from "@/lib/order-status";
import { cn, formatDate, formatPrice } from "@/lib/utils";

export function OrderProgress({ status, events }: { status: PublicOrder["status"]; events: PublicOrder["events"] }) {
  if (status === "CANCELLED") {
    return (
      <p className="flex items-center gap-3 rounded-2xl bg-danger-soft px-5 py-4">
        <XCircle className="size-5 text-danger" aria-hidden /> This order was cancelled.
      </p>
    );
  }
  if (status === "PENDING_PAYMENT") {
    return <p className="rounded-2xl bg-accent-soft px-5 py-4">We haven&apos;t received payment for this order yet.</p>;
  }
  const current = STATUS_FLOW.indexOf(status);
  const when = (s: string) => events.findLast((e) => e.status === s)?.createdAt;
  return (
    <ol className="grid gap-4 sm:grid-cols-4" aria-label="Order progress">
      {STATUS_FLOW.map((s, i) => {
        const done = i <= current;
        const at = when(s);
        return (
          <li key={s} className="flex items-start gap-3 sm:flex-col">
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-full border-2",
                done ? "border-ink bg-ink text-white" : "border-line-strong text-ink-faint",
              )}
            >
              {done ? <Check className="size-4" aria-hidden /> : <Circle className="size-3" aria-hidden />}
            </span>
            <span>
              <span className={cn("block font-medium", !done && "text-ink-faint")}>
                {STATUS_LABEL[s]}
                <span className="sr-only">{done ? " (done)" : " (upcoming)"}</span>
              </span>
              {at && <span className="block text-sm text-ink-soft">{formatDate(at)}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetails({ order }: { order: PublicOrder }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="rounded-[var(--radius-card)] border border-line p-6">
        <h2 className="text-xl font-medium">Items</h2>
        <ul className="mt-4 divide-y divide-line">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 py-3">
              <span>
                <span className="block">{i.productName}</span>
                <span className="text-sm text-ink-soft">
                  {i.variantLabel} · Qty {i.quantity} · {formatPrice(i.unitPrice)} each
                </span>
              </span>
              <span className="tabular">{formatPrice(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-2 border-t border-line pt-4 text-ink-soft">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="tabular text-ink">{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Shipping</dt>
            <dd className="tabular text-ink">{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</dd>
          </div>
          <div className="flex items-baseline justify-between pt-2 text-ink">
            <dt className="font-medium">Total</dt>
            <dd className="tabular text-2xl">{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </div>
      <dl className="space-y-5 rounded-[var(--radius-card)] bg-brand-mist p-6">
        <div>
          <dt className="eyebrow">Order number</dt>
          <dd className="tabular mt-1 text-lg font-medium tracking-wider">{order.orderNumber}</dd>
        </div>
        <div>
          <dt className="eyebrow">Placed</dt>
          <dd className="mt-1">{formatDate(order.createdAt)}</dd>
        </div>
        <div>
          <dt className="eyebrow">Payment</dt>
          <dd className="mt-1">
            {order.paymentMethod === "RAZORPAY" && order.paymentStatus !== "PAID" ? "Online, pending" : PAYMENT_LABEL[order.paymentMethod]}
          </dd>
        </div>
        <div>
          <dt className="eyebrow">Delivering to</dt>
          <dd className="mt-1">
            {order.city}, {order.state} {order.pincode}
          </dd>
        </div>
      </dl>
    </div>
  );
}
