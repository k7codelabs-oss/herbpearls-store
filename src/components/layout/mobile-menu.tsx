"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { mainNav } from "@/components/layout/nav-links";
import { OnNavigate } from "@/components/layout/on-navigate";
import { cn } from "@/lib/utils";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const closeMenu = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-11 place-items-center rounded-full transition-colors hover:bg-brand-mist md:hidden"
        aria-label="Open menu"
        aria-haspopup="dialog"
      >
        <Menu className="size-5" aria-hidden />
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === ref.current && setOpen(false)}
        aria-label="Menu"
        className="m-0 h-dvh max-h-dvh w-[min(22rem,88vw)] bg-white p-0 text-ink backdrop:bg-ink/40 open:animate-fade-in"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <span className="eyebrow">Menu</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid size-11 place-items-center rounded-full hover:bg-brand-mist"
            aria-label="Close menu"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <OnNavigate onChange={closeMenu} />
        <nav aria-label="Mobile" className="px-3 py-4">
          <Suspense fallback={<MenuLinks pathname="" />}>
            <CurrentMenuLinks />
          </Suspense>
        </nav>
      </dialog>
    </>
  );
}

function CurrentMenuLinks() {
  return <MenuLinks pathname={usePathname()} />;
}

function MenuLinks({ pathname }: { pathname: string }) {
  return (
    <ul className="space-y-1">
      {mainNav.map((item) => (
        <li key={item.href}>
          <MenuLink href={item.href} active={(item.href === "/" ? pathname === "/" : pathname.startsWith(item.href))}>
            {item.label}
          </MenuLink>
        </li>
      ))}
    </ul>
  );
}

function MenuLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-12 items-center rounded-xl px-4 text-lg font-light transition-colors hover:bg-brand-mist",
        active && "bg-brand-mist font-normal text-brand-strong",
      )}
    >
      {children}
    </Link>
  );
}
