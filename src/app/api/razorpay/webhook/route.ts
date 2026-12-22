import { revalidateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog";
import { confirmPaidOrder } from "@/lib/orders";
import { verifyWebhookSignature } from "@/lib/razorpay";

/**
 * Razorpay webhook (Dashboard → Webhooks → payment.captured, order.paid).
 * A backstop for when the customer closes the tab before the checkout callback
 * reaches us. confirmPaidOrder is idempotent, so double delivery is harmless.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, signature)) {
    return Response.json({ error: "invalid signature" }, { status: 400 });
  }

  let event: { event?: string; payload?: { payment?: { entity?: { id?: string; order_id?: string } } } };
  try {
    event = JSON.parse(raw);
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }

  if (event.event === "payment.captured" || event.event === "order.paid") {
    const payment = event.payload?.payment?.entity;
    if (payment?.order_id && payment.id) {
      const order = await confirmPaidOrder(payment.order_id, payment.id);
      if (order) revalidateTag(CATALOG_TAG, "max");
    }
  }
  return Response.json({ received: true });
}
