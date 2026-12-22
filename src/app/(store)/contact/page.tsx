import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Herbpearls Remedies about products or an order.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const details = [
    site.email && { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
    site.phone && { icon: Phone, label: "Phone", value: site.phone, href: `tel:${site.phone}` },
    site.whatsapp && { icon: MessageCircle, label: "WhatsApp", value: "Chat with us", href: `https://wa.me/${site.whatsapp}` },
    site.address && { icon: MapPin, label: "Address", value: site.address },
    { icon: Clock, label: "Hours", value: site.supportHours },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];

  return (
    <div className="container-page grid gap-14 py-14 md:py-20 lg:grid-cols-[1fr_1.3fr]">
      <div className="space-y-6">
        <p className="eyebrow">Contact</p>
        <h1 className="text-5xl sm:text-6xl">We&apos;re here to help.</h1>
        <p className="text-lg text-ink-soft">Questions about a product or an order? Send us a message and we&apos;ll get back to you.</p>
        <ul className="space-y-4 pt-4">
          {details.map(({ icon: Icon, label, value, href }) => (
            <li key={label} className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-mist">
                <Icon className="size-5 text-brand-strong" aria-hidden />
              </span>
              <span>
                <span className="block text-sm text-ink-faint">{label}</span>
                {href ? (
                  <a href={href} className="text-ink underline-offset-4 hover:underline">
                    {value}
                  </a>
                ) : (
                  <span>{value}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-[var(--radius-card)] border border-line p-6 sm:p-10">
        <ContactForm />
      </div>
    </div>
  );
}
