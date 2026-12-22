"use server";

import { z } from "zod";
import { db } from "@/lib/db";

export type ContactState = { status: "idle" | "sent" } | { status: "error"; errors: Record<string, string>; values: Record<string, string> };

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.email("Enter a valid email address"),
  phone: z.string().trim().max(20).optional(),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(2000),
});

export async function sendMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: bots fill every field; people never see this one.
  if (formData.get("company")) return { status: "sent" };
  const values = Object.fromEntries(["name", "email", "phone", "message"].map((k) => [k, String(formData.get(k) ?? "")]));
  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { status: "error", errors, values };
  }
  await db.contactMessage.create({ data: { ...parsed.data, phone: parsed.data.phone || null } });
  return { status: "sent" };
}
