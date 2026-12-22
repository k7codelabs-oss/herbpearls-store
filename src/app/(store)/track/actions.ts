"use server";

import { z } from "zod";
import { getPublicOrder, type PublicOrder } from "@/lib/orders";

export type TrackState =
  | { status: "idle" }
  | { status: "error"; message: string; orderNumber?: string; phone?: string }
  | { status: "found"; order: Omit<PublicOrder, "phone"> };

const schema = z.object({
  orderNumber: z.string().trim().toUpperCase().regex(/^HP[0-9A-Z]{8}$/, "Order numbers look like HP7K3M9Q2X"),
  phone: z
    .string()
    .transform((s) => s.replace(/\D/g, "").slice(-10))
    .pipe(z.string().length(10, "Enter the 10-digit mobile number used at checkout")),
});

/** Requires both the order number and the phone on the order, so order numbers alone reveal nothing. */
export async function trackOrder(_prev: TrackState, formData: FormData): Promise<TrackState> {
  const raw = { orderNumber: String(formData.get("orderNumber") ?? ""), phone: String(formData.get("phone") ?? "") };
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message, ...raw };

  const order = await getPublicOrder(parsed.data.orderNumber);
  if (!order || order.phone !== parsed.data.phone) {
    return { status: "error", message: "We couldn't find an order with those details. Check both and try again.", ...raw };
  }
  const safe: Partial<PublicOrder> = { ...order };
  delete safe.phone;
  return { status: "found", order: safe as Omit<PublicOrder, "phone"> };
}
