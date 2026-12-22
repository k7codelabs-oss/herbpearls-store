import type { OrderStatus, PaymentStatus } from "@/generated/prisma/enums";
import { STATUS_LABEL } from "@/lib/order-status";
import { cn } from "@/lib/utils";

const tone: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-accent-soft text-ink",
  CONFIRMED: "bg-brand-wash text-ink",
  PACKED: "bg-brand-wash text-ink",
  SHIPPED: "bg-[#e8eefc] text-ink",
  DELIVERED: "bg-success-soft text-success",
  CANCELLED: "bg-danger-soft text-danger",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap", tone[status])}>{STATUS_LABEL[status]}</span>;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  const map = {
    PENDING: "bg-[#f1f4f6] text-ink-soft",
    PAID: "bg-success-soft text-success",
    FAILED: "bg-danger-soft text-danger",
    REFUNDED: "bg-[#f1f4f6] text-ink-soft",
  } as const;
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-medium", map[status])}>{status.charAt(0) + status.slice(1).toLowerCase()}</span>;
}
