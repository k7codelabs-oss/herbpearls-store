import Link from "next/link";
import { Truck } from "lucide-react";
import { HerbpearlsLogo } from "@/components/brand/logo";
import { CartButton } from "@/components/cart/cart-button";
import { DesktopNav } from "@/components/layout/desktop-nav";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { commerce } from "@/lib/site";
import { formatPrice } from "@/lib/utils";

/*
 * The stacked Herbpearls logo has a 200px minimum width and needs clear space
 * of ¼ its height (~36px) on every side. It sits in its own row that scrolls
 * away; the slim navigation row below it stays pinned.
 */
export function SiteHeader() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <div className="bg-ink text-white">
        <p className="container-page flex h-10 items-center justify-center gap-2 text-center text-[0.8rem] tracking-wide sm:text-sm">
          <Truck className="size-4 shrink-0 text-amber" aria-hidden />
          <span>
            Free shipping over {formatPrice(commerce.freeShippingThreshold)}
            {commerce.codEnabled && <span className="hidden sm:inline"> · Cash on delivery across India</span>}
          </span>
        </p>
      </div>

      <header className="bg-white">
        <div className="container-page flex justify-center py-9">
          <Link href="/" aria-label="Herbpearls Remedies home" className="rounded-lg">
            <HerbpearlsLogo width={200} priority />
          </Link>
        </div>
      </header>

      <div className="sticky top-0 z-40 border-y border-line bg-white/90 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
        <div className="container-page grid h-14 grid-cols-[2.75rem_1fr_2.75rem] items-center gap-4">
          <div className="flex items-center">
            <MobileMenu />
          </div>
          <div className="flex justify-center">
            <DesktopNav />
            <Link href="/shop" className="flex h-11 items-center px-3 text-[0.95rem] font-medium md:hidden">
              Shop all
            </Link>
          </div>
          <CartButton />
        </div>
      </div>
    </>
  );
}
