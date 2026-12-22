import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { brands, products } from "./catalog";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! }),
});

/**
 * Idempotent: upserts by slug / SKU, so it can be re-run after editing
 * catalog.ts without duplicating rows or touching existing orders.
 */
async function main() {
  for (const b of brands) {
    await prisma.brand.upsert({
      where: { slug: b.slug },
      update: { ...b },
      create: { ...b },
    });
  }

  for (const p of products) {
    const brand = await prisma.brand.findUniqueOrThrow({ where: { slug: p.brandSlug } });
    const { variants, highlights, ingredients, images, ...rest } = p;
    const data = {
      slug: rest.slug,
      name: rest.name,
      tagline: rest.tagline,
      shortDescription: rest.shortDescription,
      description: rest.description,
      howToUse: rest.howToUse,
      cautions: rest.cautions,
      category: rest.category,
      isFeatured: rest.isFeatured,
      sortOrder: rest.sortOrder,
      highlights: JSON.stringify(highlights),
      ingredients: JSON.stringify(ingredients),
      images: JSON.stringify(images),
      brandId: brand.id,
    };
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: data,
      create: data,
    });

    for (const v of variants) {
      await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: { ...v, productId: product.id },
        create: { ...v, productId: product.id },
      });
    }
  }

  const count = await prisma.product.count();
  console.log(`Seeded ${brands.length} brands and ${count} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
