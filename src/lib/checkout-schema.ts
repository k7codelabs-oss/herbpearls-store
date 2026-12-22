import { z } from "zod";
import { INDIAN_STATES, commerce } from "@/lib/site";

/** Shared by the checkout form (instant feedback) and the server action (the real check). */
export const addressSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
  email: z.email("Enter a valid email address").max(120),
  phone: z
    .string()
    .trim()
    .transform((s) => s.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number")),
  addressLine1: z.string().trim().min(5, "Enter your house number and street").max(160),
  addressLine2: z.string().trim().max(160).optional().default(""),
  city: z.string().trim().min(2, "Enter your town or city").max(60),
  state: z.enum(INDIAN_STATES, { error: "Choose your state" }),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6-digit pincode"),
  notes: z.string().trim().max(300, "Keep notes under 300 characters").optional().default(""),
});

export const checkoutSchema = addressSchema.extend({
  paymentMethod: z.enum(["COD", "RAZORPAY"], { error: "Choose a payment method" }),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(commerce.maxQuantityPerItem),
      }),
    )
    .min(1, "Your cart is empty")
    .max(30),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type AddressField = keyof z.infer<typeof addressSchema>;
export type FieldErrors = Partial<Record<AddressField | "paymentMethod" | "items", string>>;

export function firstErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof FieldErrors;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
