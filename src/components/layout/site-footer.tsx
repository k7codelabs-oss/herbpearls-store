import Link from "next/link";
import { cacheLife } from "next/cache";
import { HerbpearlsLogo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/lib/site";

const columns = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All products" },
      { href: "/products/dard-kash-oil", label: "Dard Kash Oil" },
      { href: "/cart", label: "Cart" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/track", label: "Track your order" },
      { href: "/policies/shipping", label: "Shipping" },
      { href: "/policies/returns", label: "Returns & refunds" },
      { href: "/contact", label: "Contact us" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About Herbpearls" },
      { href: "/policies/privacy", label: "Privacy policy" },
      { href: "/policies/terms", label: "Terms of service" },
    ],
  },
];

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  const socials = Object.entries(site.social).filter(([, url]) => url);
  return (
    <footer className="mt-auto">
      {/* Reversed white logo on the sampled brand blue, no panel, per the guidelines */}
      <section className="bg-brand">
        <div className="container-page flex flex-col items-center gap-10 py-16 text-center md:flex-row md:justify-between md:text-left">
          <div className="p-2">
            <HerbpearlsLogo variant="white" width={200} />
          </div>
          <div className="max-w-xl space-y-6">
            {/* Large text only on brand blue (Deep Ink 3.6:1 passes for 24px+) */}
            <p className="text-3xl leading-tight font-light text-ink sm:text-4xl">Care begins with clarity.</p>
            <ButtonLink href="/shop" size="lg">
              Shop the range
            </ButtonLink>
          </div>
        </div>
      </section>

      <div className="bg-ink text-white">
        <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <p className="text-lg">{site.name}</p>
            <p className="text-sm leading-relaxed text-[#b8cdd6]">{site.tagline}</p>
            {(site.email || site.phone) && (
              <ul className="space-y-1 text-sm text-[#b8cdd6]">
                {site.email && (
                  <li>
                    <a href={`mailto:${site.email}`} className="hover:text-white">
                      {site.email}
                    </a>
                  </li>
                )}
                {site.phone && (
                  <li>
                    <a href={`tel:${site.phone}`} className="hover:text-white">
                      {site.phone}
                    </a>
                  </li>
                )}
              </ul>
            )}
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-sm font-medium tracking-[0.14em] text-white uppercase">{col.title}</p>
              <ul className="mt-4 space-y-1">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-flex min-h-9 items-center text-[#b8cdd6] transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="border-t border-white/10">
          <div className="container-page flex flex-col gap-3 py-6 text-sm text-[#b8cdd6] sm:flex-row sm:items-center sm:justify-between">
            <p>
              © <CurrentYear /> {site.name}. All rights reserved.
              {site.gstin && <span className="ml-2">GSTIN {site.gstin}</span>}
            </p>
            <div className="flex items-center gap-4">
              <p>Secure payments · Cash on delivery</p>
              {socials.map(([name, url]) => (
                <a key={name} href={url} className="capitalize hover:text-white" rel="noopener noreferrer" target="_blank">
                  {name}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
