import Link from "next/link";
import { ArrowRight, Banknote, Droplets, HandHeart, Leaf, ScrollText, ShieldCheck, Truck } from "lucide-react";
import { DardKashLogo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { ProductVisual } from "@/components/product/product-visual";
import { ProductCard } from "@/components/product/product-card";
import { Price } from "@/components/product/price";
import { getFeaturedProducts, getProducts, startingVariant } from "@/lib/catalog";
import { commerce } from "@/lib/site";
import { formatPrice } from "@/lib/utils";

const values = [
  {
    icon: Leaf,
    title: "Rooted in Ayurveda",
    body: "Botanical traditions, made for how people live and move today.",
  },
  {
    icon: HandHeart,
    title: "Human-centred care",
    body: "Every product starts with the person using it: comfort, balance and movement.",
  },
  {
    icon: ScrollText,
    title: "Clear information",
    body: "Plain directions, honest labels and cautions you can actually read.",
  },
  {
    icon: Truck,
    title: "Delivered across India",
    body: `Free shipping over ${formatPrice(commerce.freeShippingThreshold)}, with cash on delivery available.`,
  },
];

const ritual = [
  { n: "01", title: "Warm", body: "Take a small amount of oil and warm it between your palms." },
  { n: "02", title: "Massage", body: "Work it into the area with slow, circular strokes until absorbed." },
  { n: "03", title: "Repeat", body: "Use 2–3 times a day, or as directed by your physician." },
];

const faqs = [
  {
    q: "Do you offer cash on delivery?",
    a: "Yes. Choose Cash on Delivery at checkout and pay when your order arrives. Online payment by UPI, card and netbanking is also available.",
  },
  {
    q: "How long does delivery take?",
    a: "Most orders are dispatched within 1–2 working days. Delivery times depend on your pincode; see our shipping policy for details.",
  },
  {
    q: "How can I track my order?",
    a: "Use the Track order page with your order number and the phone number you checked out with.",
  },
  {
    q: "Is Dard Kash for external use only?",
    a: "Yes. Dard Kash is a body massage oil for external use. Do a patch test before first use and avoid the eyes and broken skin.",
  },
];

export default async function HomePage() {
  const [featured, all] = await Promise.all([getFeaturedProducts(), getProducts()]);
  const hero = featured[0] ?? all[0];

  return (
    <>
      {/* ── Hero ─────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="container-page grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div className="animate-fade-up space-y-7">
            <p className="eyebrow">Ayurvedic body care</p>
            <h1 className="text-5xl text-ink sm:text-6xl lg:text-7xl">
              Herbal care, <span className="text-brand">clearly</span> expressed.
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-ink-soft">
              Herbpearls Remedies brings botanical tradition and human-centred care together, starting with Dard Kash,
              our Ayurvedic pain relief &amp; body massage oil.
            </p>
            <div className="flex flex-wrap gap-3">
              {hero && (
                <ButtonLink href={`/products/${hero.slug}`} size="lg">
                  Shop {hero.brand.name}
                  <ArrowRight className="size-5" aria-hidden />
                </ButtonLink>
              )}
              <ButtonLink href="/about" size="lg" variant="outline">
                Our approach
              </ButtonLink>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-3 pt-2 text-sm text-ink-soft">
              {commerce.codEnabled && (
                <li className="flex items-center gap-2">
                  <Banknote className="size-5 text-brand-strong" aria-hidden /> Cash on delivery
                </li>
              )}
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-5 text-brand-strong" aria-hidden /> Secure payments
              </li>
              <li className="flex items-center gap-2">
                <Truck className="size-5 text-brand-strong" aria-hidden /> Ships across India
              </li>
            </ul>
          </div>

          {hero && (
            <div className="relative mx-auto w-full max-w-lg">
              {/* Soft glow. Radial gradients instead of a CSS blur filter: same look, but no per-frame blur cost on phones. */}
              <div
                aria-hidden
                className="absolute -inset-12 opacity-80"
                style={{
                  background:
                    "radial-gradient(closest-side at 30% 30%, var(--color-brand-wash), transparent), radial-gradient(closest-side at 72% 75%, var(--color-accent-soft), transparent)",
                }}
              />
              <Link
                href={`/products/${hero.slug}`}
                className="relative block overflow-hidden rounded-[2rem] border border-line bg-white shadow-[0_30px_60px_-30px_rgba(21,58,73,0.35)] transition-transform duration-500 hover:-translate-y-1"
              >
                <ProductVisual
                  uid="hero"
                  name={hero.name}
                  images={hero.images}
                  sizeLabel={startingVariant(hero).label}
                  toneKey={hero.category}
                  priority
                />
                <div className="flex items-center justify-between gap-4 border-t border-line px-6 py-4">
                  <div>
                    <p className="font-medium">{hero.name}</p>
                    <p className="text-sm text-ink-soft">{hero.variants.map((v) => v.label).join(" · ")}</p>
                  </div>
                  <Price price={startingVariant(hero).price} mrp={startingVariant(hero).mrp} size="sm" prefix={hero.variants.length > 1 ? "From" : undefined} />
                </div>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Product brand spotlight ───────────────────── */}
      {hero && (
        <section className="bg-brand-mist py-20 md:py-28" aria-labelledby="spotlight-title">
          <div className="container-page grid items-center gap-12 lg:grid-cols-2">
            {/* Logo on white, with clear space ≥ ¼ logo height */}
            <div className="flex justify-center rounded-[2rem] bg-white px-8 py-14 sm:px-16 sm:py-16">
              <DardKashLogo width={300} fluid />
            </div>
            <div className="space-y-6">
              <p className="eyebrow">From the range</p>
              <h2 id="spotlight-title" className="text-4xl sm:text-5xl">
                Oil, body care and movement.
              </h2>
              <p className="text-lg leading-relaxed text-ink-soft">{hero.shortDescription}</p>
              <ul className="grid gap-3 sm:grid-cols-2">
                {hero.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3">
                    <Droplets className="size-5 shrink-0 text-brand-deep" aria-hidden />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <ButtonLink href={`/products/${hero.slug}`} size="lg">
                View {hero.name}
                <ArrowRight className="size-5" aria-hidden />
              </ButtonLink>
            </div>
          </div>
        </section>
      )}

      {/* ── Values ───────────────────────────────────── */}
      <section className="py-20 md:py-28" aria-labelledby="values-title">
        <div className="container-page">
          <div className="max-w-2xl space-y-4">
            <p className="eyebrow">Why Herbpearls</p>
            <h2 id="values-title" className="text-4xl sm:text-5xl">
              Nature, care and identity.
            </h2>
          </div>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, body }) => (
              <li key={title} className="rounded-[var(--radius-card)] border border-line p-7 transition-colors duration-300 hover:border-line-strong">
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-mist">
                  <Icon className="size-6 text-brand-strong" aria-hidden strokeWidth={1.75} />
                </span>
                <h3 className="mt-6 text-xl font-medium">{title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Ritual ───────────────────────────────────── */}
      <section className="bg-ink py-20 text-white md:py-28" aria-labelledby="ritual-title">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div className="space-y-4">
            <p className="text-xs font-medium tracking-[0.16em] text-[#9fd3e6] uppercase">How to use</p>
            <h2 id="ritual-title" className="text-4xl sm:text-5xl">
              A simple, steady ritual.
            </h2>
            <p className="text-[#b8cdd6]">For external use only. Patch test before first use.</p>
          </div>
          <ol className="grid gap-5 sm:grid-cols-3">
            {ritual.map((s) => (
              <li key={s.n} className="rounded-[var(--radius-card)] border border-white/15 p-7">
                <span className="tabular text-sm tracking-[0.2em] text-amber">{s.n}</span>
                <h3 className="mt-4 text-2xl">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-[#b8cdd6]">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── The range (hidden while the hero already shows the only product) ── */}
      {all.length > 1 && (
      <section className="py-20 md:py-28" aria-labelledby="range-title">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-4">
              <p className="eyebrow">Shop</p>
              <h2 id="range-title" className="text-4xl sm:text-5xl">
                The range
              </h2>
            </div>
            <Link href="/shop" className="inline-flex min-h-11 items-center gap-2 font-medium text-brand-strong hover:text-ink">
              View all products <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {all.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>
      )}

      {/* ── FAQ ──────────────────────────────────────── */}
      <section className="border-t border-line py-20 md:py-28" aria-labelledby="faq-title">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div className="space-y-4">
            <p className="eyebrow">Questions</p>
            <h2 id="faq-title" className="text-4xl sm:text-5xl">
              Good to know.
            </h2>
            <p className="text-ink-soft">
              Something else?{" "}
              <Link href="/contact" className="text-brand-strong underline underline-offset-4 hover:text-ink">
                Get in touch
              </Link>
              .
            </p>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group py-2">
                <summary className="flex min-h-14 list-none items-center justify-between gap-6 text-lg [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong transition-transform duration-300 group-open:rotate-45">
                    <svg viewBox="0 0 20 20" className="size-4">
                      <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                    </svg>
                  </span>
                </summary>
                <p className="max-w-2xl pb-5 leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
