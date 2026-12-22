import type { Metadata } from "next";
import { ProductCard } from "@/components/product/product-card";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop Ayurvedic body care from Herbpearls Remedies, including Dard Kash Ayurvedic pain relief & body massage oil.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const products = await getProducts();
  // One grid for the whole range: per-category rows looked empty with only one or two products in each.
  const categories = [...new Set(products.map((p) => p.category))];

  return (
    <div className="container-page py-14 md:py-20">
      <header className="max-w-2xl space-y-4">
        <p className="eyebrow">Shop</p>
        <h1 className="text-5xl sm:text-6xl">The Herbpearls range</h1>
        <p className="text-lg text-ink-soft">Herbal care, clearly expressed. Every product ships across India with cash on delivery available.</p>
      </header>

      {products.length > 0 && (
        <section className="mt-14" aria-labelledby="all-products">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
            <h2 id="all-products" className="text-2xl">
              All products
            </h2>
            <p className="text-sm text-ink-faint">
              {products.length} {products.length === 1 ? "product" : "products"}
              {categories.length > 1 && ` in ${categories.length} categories`}
            </p>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 3} showCategory={categories.length > 1} />
            ))}
          </div>
        </section>
      )}

      {products.length === 0 && <p className="mt-14 text-ink-soft">New products are on their way. Please check back soon.</p>}
    </div>
  );
}
