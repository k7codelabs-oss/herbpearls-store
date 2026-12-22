import { Suspense } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Card, PageHeader, Skeleton } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatDate, formatPrice } from "@/lib/utils";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Today at a glance." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Dashboard />
      </Suspense>
    </>
  );
}

async function Dashboard() {
  await requireAdmin();
  const now = new Date();
  const startOfDay = new Date(now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) + "T00:00:00+05:30");
  const since30 = new Date(now.getTime() - 30 * 864e5);
  const counted = { status: { notIn: ["CANCELLED", "PENDING_PAYMENT"] as ("CANCELLED" | "PENDING_PAYMENT")[] } };

  const [today, last30, toShip, lowStock, recent, unread] = await Promise.all([
    db.order.aggregate({ where: { ...counted, createdAt: { gte: startOfDay } }, _count: true, _sum: { total: true } }),
    db.order.aggregate({ where: { ...counted, createdAt: { gte: since30 } }, _count: true, _sum: { total: true } }),
    db.order.count({ where: { status: { in: ["CONFIRMED", "PACKED"] } } }),
    db.productVariant.findMany({ where: { isActive: true, stock: { lte: 10 } }, include: { product: { select: { name: true, id: true } } }, orderBy: { stock: "asc" } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    db.contactMessage.count({ where: { isRead: false } }),
  ]);

  const stats = [
    { label: "Orders today", value: String(today._count) },
    { label: "Sales today", value: formatPrice(today._sum.total ?? 0) },
    { label: "Sales, last 30 days", value: formatPrice(last30._sum.total ?? 0), sub: `${last30._count} orders` },
    { label: "Waiting to ship", value: String(toShip), href: "/admin/orders?status=CONFIRMED" },
  ];

  return (
    <div className="space-y-8">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label}>
            <Card>
              <p className="text-sm text-ink-soft">{s.label}</p>
              <p className="tabular mt-2 text-3xl">{s.value}</p>
              {s.sub && <p className="mt-1 text-sm text-ink-faint">{s.sub}</p>}
              {s.href && (
                <Link href={s.href} className="mt-2 inline-flex items-center gap-1 text-sm text-brand-strong hover:underline">
                  View <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              )}
            </Card>
          </li>
        ))}
      </ul>

      <div className="grid gap-8 xl:grid-cols-[2fr_1fr]">
        <Card className="overflow-x-auto">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm text-brand-strong hover:underline">
              All orders
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-ink-soft">No orders yet.</p>
          ) : (
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead className="text-ink-faint">
                <tr className="border-b border-line">
                  <th className="py-2 font-normal">Order</th>
                  <th className="py-2 font-normal">Customer</th>
                  <th className="py-2 font-normal">Status</th>
                  <th className="py-2 text-right font-normal">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recent.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3">
                      <Link href={`/admin/orders/${o.id}`} className="tabular font-medium hover:text-brand-strong">
                        {o.orderNumber}
                      </Link>
                      <div className="text-xs text-ink-faint">{formatDate(o.createdAt)}</div>
                    </td>
                    <td className="py-3">{o.customerName}</td>
                    <td className="py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="tabular py-3 text-right">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <div className="space-y-8">
          <Card>
            <h2 className="flex items-center gap-2 text-xl">
              {lowStock.length > 0 && <AlertTriangle className="size-5 text-accent" aria-hidden />} Low stock
            </h2>
            {lowStock.length === 0 ? (
              <p className="mt-3 text-sm text-ink-soft">All sizes have more than 10 in stock.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line text-sm">
                {lowStock.map((v) => (
                  <li key={v.id} className="flex justify-between py-2">
                    <Link href={`/admin/products/${v.product.id}`} className="hover:text-brand-strong">
                      {v.product.name} · {v.label}
                    </Link>
                    <span className={`tabular font-medium ${v.stock === 0 ? "text-danger" : ""}`}>{v.stock}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <h2 className="text-xl">Messages</h2>
            <p className="mt-2 text-sm text-ink-soft">
              {unread} unread {unread === 1 ? "message" : "messages"}.{" "}
              <Link href="/admin/messages" className="text-brand-strong hover:underline">
                Open inbox
              </Link>
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
