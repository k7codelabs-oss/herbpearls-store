import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { logout } from "@/app/admin/actions";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#f6f9fa] lg:flex-row">
      <aside className="bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between px-5 py-4 lg:block lg:py-6">
          <Link href="/admin" className="block">
            <span className="block text-lg">Herbpearls</span>
            <span className="block text-xs tracking-[0.16em] text-[#9fd3e6] uppercase">Store admin</span>
          </Link>
        </div>
        <div className="px-3 pb-3 lg:flex-1">
          <AdminNav />
        </div>
        <div className="hidden space-y-1 border-t border-white/10 p-3 lg:block">
          <Link href="/" target="_blank" className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-[#b8cdd6] hover:bg-white/10 hover:text-white">
            <ExternalLink className="size-[18px]" aria-hidden /> View store
          </Link>
          <form action={logout}>
            <button type="submit" className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-[#b8cdd6] hover:bg-white/10 hover:text-white">
              <LogOut className="size-[18px]" aria-hidden /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <main id="main" className="min-w-0 flex-1 px-5 py-8 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
