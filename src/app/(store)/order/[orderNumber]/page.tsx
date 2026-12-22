import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CircleCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { OrderDetails, OrderProgress } from "@/components/order/order-summary";
import { getPublicOrder } from "@/lib/orders";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

export default function OrderPage({ params }: PageProps<"/order/[orderNumber]">) {
  return (
    <div className="container-page py-12 md:py-16">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[var(--radius-card)] bg-brand-mist" aria-label="Loading order" />}>
        {params.then(({ orderNumber }) => (
          <Order orderNumber={orderNumber} />
        ))}
      </Suspense>
    </div>
  );
}

async function Order({ orderNumber }: { orderNumber: string }) {
  await connection();
  const order = await getPublicOrder(orderNumber.toUpperCase());
  if (!order) notFound();
  const paid = order.paymentMethod === "COD" || order.paymentStatus === "PAID";

  return (
    <div className="space-y-10">
      <header className="animate-fade-up space-y-4">
        <CircleCheck className="size-12 text-success" aria-hidden strokeWidth={1.5} />
        <h1 className="text-4xl sm:text-5xl">{paid ? `Thank you, ${order.firstName}.` : "Your order is saved."}</h1>
        <p className="max-w-2xl text-lg text-ink-soft">
          {paid
            ? "Your order is confirmed. We'll let you know by SMS and email when it ships."
            : "We're waiting for payment confirmation. This usually takes a moment; refresh this page to check."}{" "}
          Keep your order number <span className="tabular font-medium text-ink">{order.orderNumber}</span> handy to track it.
        </p>
      </header>
      <OrderProgress status={order.status} events={order.events} />
      <OrderDetails order={order} />
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/shop">Continue shopping</ButtonLink>
        <ButtonLink href="/track" variant="outline">
          Track an order
        </ButtonLink>
      </div>
    </div>
  );
}
