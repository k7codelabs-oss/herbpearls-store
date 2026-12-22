import "server-only";
import crypto from "node:crypto";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { OrderStatus } from "@/generated/prisma/enums";

// No 0/O/1/I/L, so order numbers are easy to read out over the phone.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function newOrderNumber() {
  let s = "";
  for (let i = 0; i < 8; i++) s += ALPHABET[crypto.randomInt(ALPHABET.length)];
  return `HP${s}`;
}

export class OutOfStockError extends Error {
  constructor(public sku: string) {
    super(`Not enough stock for ${sku}`);
  }
}

/**
 * Decrements stock for every line in one transaction. Each update only
 * succeeds if enough stock remains, so two simultaneous orders can't oversell.
 */
export async function commitStock(tx: Prisma.TransactionClient, orderId: string) {
  const items = await tx.orderItem.findMany({ where: { orderId } });
  for (const item of items) {
    if (!item.variantId) continue;
    const res = await tx.productVariant.updateMany({
      where: { id: item.variantId, stock: { gte: item.quantity } },
      data: { stock: { decrement: item.quantity } },
    });
    if (res.count === 0) throw new OutOfStockError(item.sku);
  }
  await tx.order.update({ where: { id: orderId }, data: { stockCommitted: true } });
}

export async function restoreStock(tx: Prisma.TransactionClient, orderId: string) {
  const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
  if (!order.stockCommitted) return;
  for (const item of order.items) {
    if (!item.variantId) continue;
    await tx.productVariant.update({
      where: { id: item.variantId },
      data: { stock: { increment: item.quantity } },
    });
  }
  await tx.order.update({ where: { id: orderId }, data: { stockCommitted: false } });
}

/**
 * Marks an online order as paid. Safe to call twice (checkout callback and
 * webhook can both arrive): the second call is a no-op.
 */
export async function confirmPaidOrder(razorpayOrderId: string, razorpayPaymentId: string) {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { razorpayOrderId } });
    if (!order) return null;
    if (order.paymentStatus === "PAID") return order;

    let note = `Paid online (${razorpayPaymentId})`;
    try {
      if (!order.stockCommitted) await commitStock(tx, order.id);
    } catch (e) {
      if (!(e instanceof OutOfStockError)) throw e;
      // Payment already taken: keep the order, flag it for staff to resolve.
      note += `. ATTENTION: stock ran out for ${e.sku}; contact the customer.`;
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "PAID",
        razorpayPaymentId,
        status: order.status === "PENDING_PAYMENT" ? OrderStatus.CONFIRMED : order.status,
      },
    });
    await tx.orderEvent.create({ data: { orderId: order.id, status: updated.status, note } });
    return updated;
  });
}

/** What the customer may see about an order: no full address or contact details. */
export async function getPublicOrder(orderNumber: string) {
  const order = await db.order.findUnique({
    where: { orderNumber },
    include: { items: true, events: { orderBy: { createdAt: "asc" } } },
  });
  if (!order) return null;
  return {
    orderNumber: order.orderNumber,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    firstName: order.customerName.split(" ")[0],
    city: order.city,
    state: order.state,
    pincode: order.pincode,
    phone: order.phone,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    total: order.total,
    createdAt: order.createdAt,
    items: order.items.map((i) => ({
      id: i.id,
      productName: i.productName,
      variantLabel: i.variantLabel,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      lineTotal: i.lineTotal,
    })),
    events: order.events.map((e) => ({ id: e.id, status: e.status, createdAt: e.createdAt })),
  };
}

export type PublicOrder = NonNullable<Awaited<ReturnType<typeof getPublicOrder>>>;
