import type { Metadata } from "next";
import { HandHeart, Leaf, Waves } from "lucide-react";
import { HerbpearlsLogo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: "Herbpearls Remedies: a botanical and human-centred approach to Ayurvedic body care.",
  alternates: { canonical: "/about" },
};

const pillars = [
  {
    icon: Leaf,
    title: "Botanical detail",
    body: "The leaf in our mark is a clear herbal cue: plant-inspired care, rooted in Ayurvedic tradition.",
  },
  {
    icon: HandHeart,
    title: "Human-centred care",
    body: "The figures in our symbol keep the focus on people: care, movement and everyday wellbeing.",
  },
  {
    icon: Waves,
    title: "A flowing rhythm",
    body: "Open, interlocking curves stand for balance. We aim for products that fit calmly into daily life.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-page grid items-center gap-12 py-14 md:py-20 lg:grid-cols-2">
        <div className="space-y-6">
          <p className="eyebrow">About us</p>
          <h1 className="text-5xl sm:text-6xl">Nature, care and identity.</h1>
          <p className="text-lg leading-relaxed text-ink-soft">
            Herbpearls Remedies is a botanical and human-centred body care house. We make Ayurvedic products with a
            simple promise: herbal care, clearly expressed. That means honest labels, plain directions and products
            made for the people who use them.
          </p>
          <ButtonLink href="/shop" size="lg">
            Explore the range
          </ButtonLink>
        </div>
        <div className="flex justify-center rounded-[2rem] border border-line bg-white px-8 py-14 sm:px-16 sm:py-16">
          <HerbpearlsLogo width={320} fluid />
        </div>
      </section>

      <section className="bg-brand-mist py-20 md:py-24">
        <div className="container-page">
          <h2 className="max-w-xl text-4xl">What our mark stands for</h2>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {pillars.map(({ icon: Icon, title, body }) => (
              <li key={title} className="rounded-[var(--radius-card)] bg-white p-8">
                <Icon className="size-7 text-brand-strong" aria-hidden strokeWidth={1.75} />
                <h3 className="mt-6 text-2xl">{title}</h3>
                <p className="mt-3 leading-relaxed text-ink-soft">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
