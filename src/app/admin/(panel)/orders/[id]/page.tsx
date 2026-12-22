import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Card, Skeleton } from "@/components/admin/page-header";
import { PaymentBadge, StatusBadge } from "@/components/admin/status-badge";
import { ActionForm } from "@/components/admin/action-form";
import { Field, Select, Textarea } from "@/components/ui/form";
import { updateOrderStatus } from "@/app/admin/actions";
import { STATUS_LABEL } from "@/lib/order-status";
import { OrderStatus } from "@/generated/prisma/enums";
import { formatDate, formatPrice } from "@/lib/utils";

export const metadata = { title: "Order" };

export default function OrderDetailPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      {params.then(({ id }) => (
        <OrderDetail id={id} />
      ))}
    </Suspense>
  );
}

async function OrderDetail({ id }: { id: string }) {
  await requireAdmin();
  const order = await db.order.findUnique({
    where: { id },
    include: { items: true, events: { orderBy: { createdAt: "desc" } } },
  });
  if (!order) notFound();
  const attention = order.events.some((e) => e.note?.includes("ATTENTION"));

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="inline-flex h-9 items-center gap-1 text-sm text-ink-soft hover:text-ink">
        <ChevronLeft className="size-4" aria-hidden /> Orders
      </Link>
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="tabular text-3xl tracking-wide">{order.orderNumber}</h1>
        <StatusBadge status={order.status} />
        <PaymentBadge status={order.paymentStatus} />
        <span className="text-sm text-ink-faint">Placed {formatDate(order.createdAt)}</span>
      </header>
      {attention && (
        <p role="alert" className="rounded-2xl border border-danger/30 bg-danger-soft px-5 py-4">
          This paid order couldn&apos;t reserve stock. Check the history below and contact the customer.
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card className="overflow-x-auto">
            <h2 className="mb-3 text-xl">Items</h2>
            <table className="w-full min-w-[28rem] text-left text-sm">
              <thead className="text-ink-faint">
                <tr className="border-b border-line">
                  <th className="py-2 font-normal">Product</th>
                  <th className="py-2 font-normal">SKU</th>
                  <th className="py-2 text-right font-normal">Price</th>
                  <th className="py-2 text-right font-normal">Qty</th>
                  <th className="py-2 text-right font-normal">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {order.items.map((i) => (
                  <tr key={i.id}>
                    <td className="py-3">
                      {i.productName} <span className="text-ink-soft">· {i.variantLabel}</span>
                    </td>
                    <td className="py-3 text-ink-soft">{i.sku}</td>
                    <td className="tabular py-3 text-right">{formatPrice(i.unitPrice)}</td>
                    <td className="tabular py-3 text-right">{i.quantity}</td>
                    <td className="tabular py-3 text-right">{formatPrice(i.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="text-ink-soft">
                <tr>
                  <td colSpan={4} className="pt-4 text-right">Subtotal</td>
                  <td className="tabular pt-4 text-right text-ink">{formatPrice(order.subtotal)}</td>
                </tr>
                <tr>
                  <td colSpan={4} className="pt-1 text-right">Shipping</td>
                  <td className="tabular pt-1 text-right text-ink">{formatPrice(order.shippingFee)}</td>
                </tr>
                <tr>
                  <td colSpan={4} className="pt-2 text-right font-medium text-ink">Total</td>
                  <td className="tabular pt-2 text-right text-lg text-ink">{formatPrice(order.total)}</td>
                </tr>
              </tfoot>
            </table>
          </Card>

          <Card>
            <h2 className="mb-4 text-xl">Update status</h2>
            <ActionForm action={updateOrderStatus} submitLabel="Update order" className="space-y-4">
              <input type="hidden" name="orderId" value={order.id} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="status" label="Status">
                  <Select id="status" name="status" defaultValue={order.status}>
                    {Object.values(OrderStatus).map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field id="note" label="Note" optional hint="e.g. courier and tracking number">
                  <Textarea id="note" name="note" rows={1} className="min-h-12" />
                </Field>
              </div>
              <p className="text-sm text-ink-faint">Cancelling returns reserved stock. Marking a COD order delivered marks it paid.</p>
            </ActionForm>
          </Card>

          <Card>
            <h2 className="mb-4 text-xl">History</h2>
            <ol className="space-y-4 border-l border-line pl-5">
              {order.events.map((e) => (
                <li key={e.id} className="relative">
                  <span aria-hidden className="absolute top-1.5 -left-[25px] size-2.5 rounded-full bg-brand" />
                  <p className="text-sm">
                    <StatusBadge status={e.status} /> <span className="ml-2 text-ink-faint">{formatDate(e.createdAt)}</span>
                  </p>
                  {e.note && <p className="mt-1 text-sm text-ink-soft">{e.note}</p>}
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="mb-3 text-xl">Customer</h2>
            <p>{order.customerName}</p>
            <p className="text-sm">
              <a href={`tel:+91${order.phone}`} className="text-brand-strong hover:underline">
                +91 {order.phone}
              </a>
            </p>
            <p className="text-sm">
              <a href={`mailto:${order.email}`} className="break-all text-brand-strong hover:underline">
                {order.email}
              </a>
            </p>
          </Card>
          <Card>
            <h2 className="mb-3 text-xl">Ship to</h2>
            <address className="text-sm leading-relaxed not-italic">
              {order.customerName}
              <br />
              {order.addressLine1}
              {order.addressLine2 && (
                <>
                  <br />
                  {order.addressLine2}
                </>
              )}
              <br />
              {order.city}, {order.state} {order.pincode}
              <br />
              Phone: {order.phone}
            </address>
            {order.notes && <p className="mt-3 rounded-xl bg-accent-soft px-3 py-2 text-sm">Note: {order.notes}</p>}
          </Card>
          <Card>
            <h2 className="mb-3 text-xl">Payment</h2>
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-ink-soft">Method</dt>
                <dd>{order.paymentMethod === "COD" ? "Cash on delivery" : "Razorpay"}</dd>
              </div>
              {order.razorpayOrderId && (
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-soft">Razorpay order</dt>
                  <dd className="break-all">{order.razorpayOrderId}</dd>
                </div>
              )}
              {order.razorpayPaymentId && (
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-soft">Payment ID</dt>
                  <dd className="break-all">{order.razorpayPaymentId}</dd>
                </div>
              )}
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
