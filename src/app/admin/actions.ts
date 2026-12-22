"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { CATALOG_TAG } from "@/lib/catalog";
import { checkPassword, createSession, destroySession, requireAdmin } from "@/lib/auth";
import { commitStock, OutOfStockError, restoreStock } from "@/lib/orders";
import { OrderStatus } from "@/generated/prisma/enums";

export type ActionState = { ok?: boolean; error?: string; message?: string };

// ── Session ────────────────────────────────────────────────

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const password = String(formData.get("password") ?? "");
  // Small fixed delay to slow down guessing.
  await new Promise((r) => setTimeout(r, 400));
  if (!checkPassword(password)) return { error: "That password isn't right." };
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

// ── Orders ─────────────────────────────────────────────────

const statusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(Object.values(OrderStatus) as [OrderStatus, ...OrderStatus[]]),
  note: z.string().trim().max(300).optional(),
});

export async function updateOrderStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = statusSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
    note: formData.get("note") || undefined,
  });
  if (!parsed.success) return { error: "Choose a valid status." };
  const { orderId, status, note } = parsed.data;

  try {
    await db.$transaction(async (tx) => {
      const order = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
      if (order.status === status && !note) return;

      if (status === "CANCELLED") await restoreStock(tx, orderId);
      else if (status !== "PENDING_PAYMENT" && !order.stockCommitted) await commitStock(tx, orderId);

      await tx.order.update({
        where: { id: orderId },
        data: {
          status,
          // Cash on delivery is collected on delivery.
          ...(status === "DELIVERED" && order.paymentMethod === "COD" ? { paymentStatus: "PAID" as const } : {}),
        },
      });
      await tx.orderEvent.create({ data: { orderId, status, note: note ?? null } });
    });
  } catch (e) {
    if (e instanceof OutOfStockError) return { error: `Not enough stock for ${e.sku} to confirm this order.` };
    throw e;
  }
  updateTag(CATALOG_TAG);
  return { ok: true, message: "Order updated." };
}

// ── Products ───────────────────────────────────────────────

const lines = (v: FormDataEntryValue | null) =>
  JSON.stringify(
    String(v ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
  );

const productSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2, "Name is required").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can use lowercase letters, numbers and hyphens"),
  tagline: z.string().trim().max(160),
  shortDescription: z.string().trim().max(400),
  description: z.string().trim().max(5000),
  howToUse: z.string().trim().max(2000),
  cautions: z.string().trim().max(2000),
  category: z.string().trim().min(2).max(60),
  brandId: z.string().min(1),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export async function saveProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { id, ...data } = parsed.data;

  const clash = await db.product.findFirst({ where: { slug: data.slug, NOT: { id } } });
  if (clash) return { error: "Another product already uses that slug." };

  const images = JSON.parse(lines(formData.get("images"))) as string[];
  if (images.some((i) => !i.startsWith("/"))) return { error: "Image paths must start with / (files in /public)." };

  await db.product.update({
    where: { id },
    data: {
      ...data,
      highlights: lines(formData.get("highlights")),
      ingredients: lines(formData.get("ingredients")),
      images: JSON.stringify(images),
      isActive: formData.get("isActive") === "on",
      isFeatured: formData.get("isFeatured") === "on",
    },
  });
  updateTag(CATALOG_TAG);
  return { ok: true, message: "Product saved." };
}

export async function createProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const brandId = String(formData.get("brandId") ?? "");
  if (name.length < 2) return { error: "Enter a product name." };
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
  let slug = base;
  for (let n = 2; await db.product.findUnique({ where: { slug } }); n++) slug = `${base}-${n}`;
  const product = await db.product.create({ data: { name, slug, brandId, isActive: false } });
  redirect(`/admin/products/${product.id}?created=1`);
}

const variantSchema = z.object({
  id: z.string().optional(),
  productId: z.string().min(1),
  label: z.string().trim().min(1, "Size label is required").max(40),
  sku: z.string().trim().toUpperCase().min(2, "SKU is required").max(40),
  price: z.coerce.number().positive("Price must be above 0").max(1_000_000),
  mrp: z.coerce.number().positive("MRP must be above 0").max(1_000_000),
  stock: z.coerce.number().int().min(0, "Stock can't be negative").max(1_000_000),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

/** Prices arrive in rupees from the form and are stored in paise. */
export async function saveVariant(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = variantSchema.safeParse({ ...Object.fromEntries(formData), id: formData.get("id") || undefined });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { id, price, mrp, ...rest } = parsed.data;
  if (mrp < price) return { error: "MRP can't be lower than the selling price." };

  const clash = await db.productVariant.findFirst({ where: { sku: rest.sku, ...(id ? { NOT: { id } } : {}) } });
  if (clash) return { error: `SKU ${rest.sku} is already in use.` };

  const data = {
    ...rest,
    price: Math.round(price * 100),
    mrp: Math.round(mrp * 100),
    isActive: formData.get("isActive") === "on",
  };
  if (id) await db.productVariant.update({ where: { id }, data });
  else await db.productVariant.create({ data });
  updateTag(CATALOG_TAG);
  return { ok: true, message: id ? "Size saved." : "Size added." };
}

// ── Messages ───────────────────────────────────────────────

export async function toggleMessageRead(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const msg = await db.contactMessage.findUnique({ where: { id } });
  if (msg) await db.contactMessage.update({ where: { id }, data: { isRead: !msg.isRead } });
  refresh();
}
