"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav } from "@/components/layout/nav-links";
import { cn } from "@/lib/utils";

/** The active-link state needs the URL, which streams in; the fallback is the same nav, unhighlighted. */
export function DesktopNav() {
  return (
    <Suspense fallback={<NavList pathname="" />}>
      <CurrentNav />
    </Suspense>
  );
}

function CurrentNav() {
  return <NavList pathname={usePathname()} />;
}

function NavList({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main" className="hidden md:block">
      <ul className="flex items-center gap-1">
        {mainNav.map((item) => {
          const active = (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-11 items-center rounded-full px-4 text-[0.95rem] text-ink-soft transition-colors hover:text-ink",
                  "after:absolute after:inset-x-4 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-accent after:transition-transform after:duration-300",
                  "hover:after:scale-x-100",
                  active && "text-ink after:scale-x-100",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
