import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, Banknote, ChevronRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { DardKashLogo } from "@/components/brand/logo";
import { ProductVisual } from "@/components/product/product-visual";
import { AddToCart } from "@/components/product/add-to-cart";
import { ProductCard } from "@/components/product/product-card";
import { getProductBySlug, getProductSlugs, getProducts, startingVariant } from "@/lib/catalog";
import { commerce, site } from "@/lib/site";
import { formatPrice } from "@/lib/utils";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  // Cache Components needs at least one param to validate the route at build time.
  return (slugs.length ? slugs : ["__none__"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Product not found" };
  return {
    title: p.name,
    description: p.shortDescription ?? p.tagline ?? undefined,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: {
      title: p.name,
      description: p.shortDescription ?? undefined,
      images: p.images[0] ? [p.images[0]] : p.brand.logo ? [p.brand.logo] : undefined,
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const others = (await getProducts()).filter((p) => p.id !== product.id).slice(0, 3);
  const from = startingVariant(product);
  const howTo = product.howToUse?.split("\n").filter(Boolean) ?? [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription ?? product.tagline,
    brand: { "@type": "Brand", name: product.brand.name },
    image: product.images.length ? product.images.map((i) => `${site.url}${i}`) : undefined,
    sku: from.sku,
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      name: `${product.name} ${v.label}`,
      price: (v.price / 100).toFixed(2),
      priceCurrency: "INR",
      availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site.url}/products/${product.slug}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <div className="container-page pt-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-soft">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <ChevronRight className="size-4 text-ink-faint" aria-hidden />
            <li>
              <Link href="/shop" className="hover:text-ink">
                Shop
              </Link>
            </li>
            <ChevronRight className="size-4 text-ink-faint" aria-hidden />
            <li aria-current="page" className="text-ink">
              {product.name}
            </li>
          </ol>
        </nav>
      </div>

      <section className="container-page grid gap-10 py-8 md:py-12 lg:grid-cols-2 lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductVisual
            uid={`pdp-${product.slug}`}
            name={product.name}
            images={product.images}
            sizeLabel={from.label}
            toneKey={product.category}
            priority
            className="rounded-[2rem]"
          />
          {product.images.length > 1 && (
            <ul className="mt-4 grid grid-cols-4 gap-3">
              {product.images.slice(1, 5).map((src, i) => (
                <li key={src}>
                  <ProductVisual uid={`pdp-thumb-${i}`} name={`${product.name} view ${i + 2}`} images={[src]} sizes="120px" className="rounded-xl" />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-8">
          <div className="space-y-4">
            {product.brand.slug === "dard-kash" ? (
              <div className="w-fit pt-2 pb-7">
                <DardKashLogo width={180} />
              </div>
            ) : (
              <p className="eyebrow">{product.brand.name}</p>
            )}
            <h1 className="text-4xl sm:text-5xl">{product.name}</h1>
            {product.tagline && <p className="text-lg text-ink-soft">{product.tagline}</p>}
          </div>

          <AddToCart productSlug={product.slug} productName={product.name} image={product.images[0]} variants={product.variants} />

          <ul className="grid gap-3 rounded-[var(--radius-card)] border border-line p-5 text-sm sm:grid-cols-2">
            <li className="flex items-center gap-3">
              <Truck className="size-5 shrink-0 text-brand-strong" aria-hidden />
              Free shipping over {formatPrice(commerce.freeShippingThreshold)}
            </li>
            {commerce.codEnabled && (
              <li className="flex items-center gap-3">
                <Banknote className="size-5 shrink-0 text-brand-strong" aria-hidden />
                Cash on delivery available
              </li>
            )}
            <li className="flex items-center gap-3">
              <ShieldCheck className="size-5 shrink-0 text-brand-strong" aria-hidden />
              Secure UPI, card &amp; netbanking
            </li>
            <li className="flex items-center gap-3">
              <RotateCcw className="size-5 shrink-0 text-brand-strong" aria-hidden />
              <Link href="/policies/returns" className="underline underline-offset-4 hover:text-brand-strong">
                Returns policy
              </Link>
            </li>
          </ul>

          <div className="divide-y divide-line border-y border-line">
            {product.description && (
              <Detail title="About this product" open>
                <div className="prose-copy leading-relaxed text-ink-soft">
                  {product.description.split("\n").filter(Boolean).map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
                {product.highlights.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {product.highlights.map((h) => (
                      <li key={h} className="rounded-full bg-brand-mist px-3.5 py-1.5 text-sm">
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
              </Detail>
            )}
            {howTo.length > 0 && (
              <Detail title="How to use">
                <ol className="space-y-3">
                  {howTo.map((step, i) => (
                    <li key={step} className="flex gap-4 text-ink-soft">
                      <span className="tabular mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-brand-mist text-sm font-medium text-ink">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </Detail>
            )}
            {product.ingredients.length > 0 && (
              <Detail title="Ingredients">
                <ul className="grid gap-2 text-ink-soft sm:grid-cols-2">
                  {product.ingredients.map((ing) => (
                    <li key={ing} className="flex gap-2">
                      <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-amber" />
                      {ing}
                    </li>
                  ))}
                </ul>
              </Detail>
            )}
            {product.cautions && (
              <Detail title="Cautions">
                <p className="flex gap-3 leading-relaxed text-ink-soft">
                  <AlertTriangle className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                  {product.cautions}
                </p>
              </Detail>
            )}
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="container-page border-t border-line py-20" aria-labelledby="more-title">
          <h2 id="more-title" className="text-3xl sm:text-4xl">
            More from Herbpearls
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function Detail({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="group py-2" open={open}>
      <summary className="flex min-h-14 list-none items-center justify-between text-lg font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronRight className="size-5 text-ink-soft transition-transform duration-300 group-open:rotate-90" aria-hidden />
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  );
}
