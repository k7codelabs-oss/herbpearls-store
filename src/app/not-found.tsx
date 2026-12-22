import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="container-page flex flex-1 flex-col items-center justify-center gap-5 py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="text-5xl">We couldn&apos;t find that page.</h1>
      <p className="max-w-md text-lg text-ink-soft">It may have moved, or the link may be mistyped.</p>
      <div className="flex gap-3">
        <ButtonLink href="/">Go home</ButtonLink>
        <ButtonLink href="/shop" variant="outline">
          Shop
        </ButtonLink>
      </div>
    </main>
  );
}
