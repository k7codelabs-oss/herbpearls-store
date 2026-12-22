import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductVisual } from "@/components/product/product-visual";
import { Price } from "@/components/product/price";
import { startingVariant, type CatalogProduct } from "@/lib/catalog";

export function ProductCard({
  product,
  priority,
  showCategory,
}: {
  product: CatalogProduct;
  priority?: boolean;
  /** Label the photo with the product's category (used on the all-products grid). */
  showCategory?: boolean;
}) {
  const from = startingVariant(product);
  const multiple = product.variants.length > 1;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition-[box-shadow,border-color] duration-300 hover:border-line-strong hover:shadow-[0_18px_40px_-18px_rgba(21,58,73,0.25)]">
      <div className="relative overflow-hidden">
        <ProductVisual
          uid={`card-${product.slug}`}
          name={product.name}
          images={product.images}
          sizeLabel={from.label}
          toneKey={product.category}
          priority={priority}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
          className="transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
        />
        {showCategory && (
          <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-ink shadow-sm">
            {product.category}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <p className="eyebrow">{product.brand.name}</p>
        <h3 className="text-2xl">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {product.name}
          </Link>
        </h3>
        {product.tagline && <p className="text-ink-soft">{product.tagline}</p>}
        <div className="mt-auto flex items-end justify-between gap-4 pt-2">
          <div>
            <Price price={from.price} mrp={from.mrp} prefix={multiple ? "From" : undefined} />
            {multiple && <p className="mt-1 text-sm text-ink-faint">{product.variants.map((v) => v.label).join(" · ")}</p>}
          </div>
          <span
            aria-hidden
            className="grid size-11 shrink-0 place-items-center rounded-full border border-line-strong text-ink transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-white"
          >
            <ArrowUpRight className="size-5" />
          </span>
        </div>
      </div>
      {/* keyboard focus ring on the whole card */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[var(--radius-card)] ring-brand-strong ring-offset-2 group-has-[a:focus-visible]:ring-[3px]" />
    </article>
  );
}
