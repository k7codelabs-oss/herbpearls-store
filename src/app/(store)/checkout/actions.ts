"use server";

import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { CATALOG_TAG } from "@/lib/catalog";
import { checkoutSchema, firstErrors, type CheckoutInput, type FieldErrors } from "@/lib/checkout-schema";
import { commitStock, confirmPaidOrder, newOrderNumber, OutOfStockError } from "@/lib/orders";
import { isRazorpayEnabled, razorpay, verifyPaymentSignature } from "@/lib/razorpay";
import { commerce, shippingFor, site } from "@/lib/site";

export type PaymentRequest = {
  keyId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
};

export type PlaceOrderResult =
  | { ok: true; orderNumber: string; payment?: PaymentRequest }
  | { ok: false; message: string; fieldErrors?: FieldErrors };

export async function placeOrder(input: CheckoutInput): Promise<PlaceOrderResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: firstErrors(parsed.error) };
  }
  const data = parsed.data;

  if (data.paymentMethod === "RAZORPAY" && !isRazorpayEnabled()) {
    return { ok: false, message: "Online payment is not available right now. Please choose cash on delivery." };
  }
  if (data.paymentMethod === "COD" && !commerce.codEnabled) {
    return { ok: false, message: "Cash on delivery is not available. Please pay online." };
  }

  // Merge duplicate lines, then price everything from the database.
  const qty = new Map<string, number>();
  for (const i of data.items) qty.set(i.variantId, Math.min(commerce.maxQuantityPerItem, (qty.get(i.variantId) ?? 0) + i.quantity));

  const variants = await db.productVariant.findMany({
    where: { id: { in: [...qty.keys()] }, isActive: true, product: { isActive: true } },
    include: { product: { select: { name: true } } },
  });
  if (variants.length !== qty.size) {
    return { ok: false, message: "Some items in your cart are no longer available. Please review your cart." };
  }
  const short = variants.find((v) => v.stock < qty.get(v.id)!);
  if (short) {
    return {
      ok: false,
      message:
        short.stock > 0
          ? `Only ${short.stock} of ${short.product.name} (${short.label}) left. Please lower the quantity.`
          : `${short.product.name} (${short.label}) has just sold out.`,
    };
  }

  const items = variants.map((v) => {
    const quantity = qty.get(v.id)!;
    return {
      variantId: v.id,
      productName: v.product.name,
      variantLabel: v.label,
      sku: v.sku,
      unitPrice: v.price,
      quantity,
      lineTotal: v.price * quantity,
    };
  });
  const subtotal = items.reduce((n, i) => n + i.lineTotal, 0);
  const shippingFee = shippingFor(subtotal);
  const total = subtotal + shippingFee;
  const isCod = data.paymentMethod === "COD";

  let order;
  try {
    order = await db.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber: newOrderNumber(),
          paymentMethod: data.paymentMethod,
          status: isCod ? "CONFIRMED" : "PENDING_PAYMENT",
          customerName: data.customerName,
          email: data.email,
          phone: data.phone,
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2 || null,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          notes: data.notes || null,
          subtotal,
          shippingFee,
          total,
          items: { create: items },
          events: {
            create: {
              status: isCod ? "CONFIRMED" : "PENDING_PAYMENT",
              note: isCod ? "Order placed (cash on delivery)" : "Order created, awaiting online payment",
            },
          },
        },
      });
      // COD orders are confirmed now; online orders reserve stock once paid.
      if (isCod) await commitStock(tx, created.id);
      return created;
    });
  } catch (e) {
    if (e instanceof OutOfStockError) {
      return { ok: false, message: "An item sold out while you were checking out. Please review your cart." };
    }
    throw e;
  }

  if (isCod) {
    updateTag(CATALOG_TAG);
    return { ok: true, orderNumber: order.orderNumber };
  }

  try {
    const rzp = await razorpay().orders.create({
      amount: total,
      currency: "INR",
      receipt: order.orderNumber,
      notes: { orderNumber: order.orderNumber },
    });
    await db.order.update({ where: { id: order.id }, data: { razorpayOrderId: rzp.id } });
    return {
      ok: true,
      orderNumber: order.orderNumber,
      payment: {
        keyId: process.env.RAZORPAY_KEY_ID!,
        razorpayOrderId: rzp.id,
        amount: total,
        currency: "INR",
        name: site.name,
        description: `Order ${order.orderNumber}`,
        prefill: { name: data.customerName, email: data.email, contact: data.phone },
      },
    };
  } catch (e) {
    console.error("Razorpay order creation failed", e);
    await db.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED", paymentStatus: "FAILED", events: { create: { status: "CANCELLED", note: "Payment gateway error" } } },
    });
    return { ok: false, message: "We couldn't reach the payment gateway. Please try again, or choose cash on delivery." };
  }
}

export type VerifyResult = { ok: true; orderNumber: string } | { ok: false; message: string };

/** Called by the browser after Razorpay Checkout reports success. */
export async function verifyPayment(input: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<VerifyResult> {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = input ?? {};
  if (typeof orderId !== "string" || typeof paymentId !== "string" || typeof signature !== "string") {
    return { ok: false, message: "Invalid payment response." };
  }
  if (!isRazorpayEnabled() || !verifyPaymentSignature(orderId, paymentId, signature)) {
    return { ok: false, message: "We couldn't verify this payment. If money was deducted, contact us with your order number." };
  }
  const order = await confirmPaidOrder(orderId, paymentId);
  if (!order) return { ok: false, message: "Order not found." };
  updateTag(CATALOG_TAG);
  return { ok: true, orderNumber: order.orderNumber };
}
