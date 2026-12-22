import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { parseJsonArray } from "@/lib/utils";

/** Cache tag for every storefront catalogue read. Admin edits call updateTag(CATALOG_TAG). */
export const CATALOG_TAG = "catalog";

export type CatalogVariant = {
  id: string;
  label: string;
  sku: string;
  price: number;
  mrp: number;
  stock: number;
};

export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  shortDescription: string | null;
  description: string | null;
  highlights: string[];
  ingredients: string[];
  howToUse: string | null;
  cautions: string | null;
  category: string;
  images: string[];
  isFeatured: boolean;
  brand: { slug: string; name: string; logo: string | null; logoMinWidth: number };
  variants: CatalogVariant[];
};

const include = {
  brand: { select: { slug: true, name: true, logo: true, logoMinWidth: true } },
  variants: {
    where: { isActive: true },
    orderBy: { sortOrder: "asc" as const },
    select: { id: true, label: true, sku: true, price: true, mrp: true, stock: true },
  },
};

type Row = Awaited<ReturnType<typeof findRows>>[number];
function findRows(where: object) {
  return db.product.findMany({
    where: { isActive: true, ...where },
    include,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

function toProduct(p: Row): CatalogProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    shortDescription: p.shortDescription,
    description: p.description,
    highlights: parseJsonArray(p.highlights),
    ingredients: parseJsonArray(p.ingredients),
    howToUse: p.howToUse,
    cautions: p.cautions,
    category: p.category,
    images: parseJsonArray(p.images),
    isFeatured: p.isFeatured,
    brand: p.brand,
    variants: p.variants,
  };
}

export async function getProducts(): Promise<CatalogProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const rows = await findRows({});
  return rows.filter((r) => r.variants.length > 0).map(toProduct);
}

export async function getFeaturedProducts(): Promise<CatalogProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const rows = await findRows({ isFeatured: true });
  return rows.filter((r) => r.variants.length > 0).map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<CatalogProduct | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const rows = await findRows({ slug });
  const row = rows[0];
  return row && row.variants.length > 0 ? toProduct(row) : null;
}

export async function getProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const rows = await db.product.findMany({ where: { isActive: true }, select: { slug: true } });
  return rows.map((r) => r.slug);
}

/** The lowest active price, used for "from ₹199" labels. */
export function startingVariant(p: CatalogProduct) {
  return p.variants.reduce((min, v) => (v.price < min.price ? v : min), p.variants[0]);
}
