import { Suspense } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Card, PageHeader, Skeleton } from "@/components/admin/page-header";
import { PaymentBadge, StatusBadge } from "@/components/admin/status-badge";
import { STATUS_LABEL } from "@/lib/order-status";
import { OrderStatus } from "@/generated/prisma/enums";
import { cn, formatDate, formatPrice } from "@/lib/utils";

export const metadata = { title: "Orders" };

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <PageHeader title="Orders" />
      <Suspense fallback={<Skeleton className="h-96" />}>
        {searchParams.then((sp) => (
          <Orders status={typeof sp.status === "string" ? sp.status : undefined} q={typeof sp.q === "string" ? sp.q : undefined} />
        ))}
      </Suspense>
    </>
  );
}

async function Orders({ status, q }: { status?: string; q?: string }) {
  await requireAdmin();
  const valid = status && status in OrderStatus ? (status as OrderStatus) : undefined;
  const term = q?.trim();
  const orders = await db.order.findMany({
    where: {
      ...(valid ? { status: valid } : {}),
      ...(term
        ? { OR: [{ orderNumber: { contains: term.toUpperCase() } }, { phone: { contains: term.replace(/\D/g, "") || term } }, { customerName: { contains: term } }] }
        : {}),
    },
    include: { _count: { select: { items: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const tabs = [{ key: undefined, label: "All" }, ...Object.values(OrderStatus).map((s) => ({ key: s, label: STATUS_LABEL[s] }))];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Link
              key={t.label}
              href={t.key ? `/admin/orders?status=${t.key}` : "/admin/orders"}
              aria-current={valid === t.key ? "page" : undefined}
              className={cn(
                "flex h-9 items-center rounded-full border px-3.5 text-sm transition-colors",
                valid === t.key ? "border-ink bg-ink text-white" : "border-line-strong bg-white hover:border-ink",
              )}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <form className="relative" role="search">
          {valid && <input type="hidden" name="status" value={valid} />}
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            id="order-search"
            name="q"
            defaultValue={term}
            placeholder="Order no., phone or name"
            className="h-10 w-64 rounded-full border border-line-strong bg-white pr-4 pl-9 text-sm focus:border-brand-strong focus:outline-none"
          />
        </form>
      </div>

      <Card className="overflow-x-auto p-0">
        {orders.length === 0 ? (
          <p className="p-10 text-center text-ink-soft">No orders found.</p>
        ) : (
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="bg-[#f6f9fa] text-ink-faint">
              <tr>
                <th className="px-5 py-3 font-normal">Order</th>
                <th className="px-5 py-3 font-normal">Customer</th>
                <th className="px-5 py-3 font-normal">Items</th>
                <th className="px-5 py-3 font-normal">Payment</th>
                <th className="px-5 py-3 font-normal">Status</th>
                <th className="px-5 py-3 text-right font-normal">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#f9fbfc]">
                  <td className="px-5 py-3">
                    <Link href={`/admin/orders/${o.id}`} className="tabular font-medium hover:text-brand-strong">
                      {o.orderNumber}
                    </Link>
                    <div className="text-xs text-ink-faint">{formatDate(o.createdAt)}</div>
                  </td>
                  <td className="px-5 py-3">
                    {o.customerName}
                    <div className="text-xs text-ink-faint">
                      {o.city}, {o.state}
                    </div>
                  </td>
                  <td className="tabular px-5 py-3">{o._count.items}</td>
                  <td className="px-5 py-3">
                    <span className="mr-2 text-xs text-ink-soft">{o.paymentMethod === "COD" ? "COD" : "Online"}</span>
                    <PaymentBadge status={o.paymentStatus} />
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="tabular px-5 py-3 text-right">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
