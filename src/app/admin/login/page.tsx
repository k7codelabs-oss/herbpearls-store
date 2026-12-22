import type { Metadata } from "next";
import { HerbpearlsLogo } from "@/components/brand/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-brand-mist px-5 py-12">
      <div className="w-full max-w-sm rounded-[var(--radius-card)] bg-white p-8 shadow-[0_30px_60px_-30px_rgba(21,58,73,0.35)]">
        <div className="flex justify-center pb-8">
          <HerbpearlsLogo width={200} />
        </div>
        <h1 className="text-center text-2xl">Store admin</h1>
        <LoginForm />
      </div>
    </main>
  );
}
