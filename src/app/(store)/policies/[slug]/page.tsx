import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPolicies, getPolicy } from "@/lib/policies";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return getPolicies().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const p = getPolicy((await params).slug);
  return p ? { title: p.title, description: p.summary, alternates: { canonical: `/policies/${p.slug}` } } : {};
}

export default async function PolicyPage({ params }: PageProps<"/policies/[slug]">) {
  const { slug } = await params;
  const policy = getPolicy(slug);
  if (!policy) notFound();
  const all = getPolicies();

  return (
    <div className="container-page grid gap-12 py-14 md:py-20 lg:grid-cols-[14rem_1fr]">
      <nav aria-label="Policies" className="lg:sticky lg:top-24 lg:self-start">
        <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          {all.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/policies/${p.slug}`}
                aria-current={p.slug === slug ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center rounded-full px-4 text-ink-soft transition-colors hover:bg-brand-mist hover:text-ink lg:rounded-xl",
                  p.slug === slug && "bg-brand-mist text-ink",
                )}
              >
                {p.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <article className="max-w-3xl">
        <p className="eyebrow">Policies</p>
        <h1 className="mt-4 text-4xl sm:text-5xl">{policy.title}</h1>
        <p className="mt-4 text-lg text-ink-soft">{policy.summary}</p>
        <div className="prose-copy mt-6 leading-relaxed text-ink-soft">
          {policy.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.body.map((b) => (
                <p key={b}>{b}</p>
              ))}
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
