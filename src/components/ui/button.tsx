import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap select-none " +
  "transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-out " +
  "active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 touch-manipulation";

const variants: Record<Variant, string> = {
  // White on Deep Ink: 12:1. The strongest, calmest CTA within the palette.
  primary: "bg-ink text-white hover:bg-[#0f2d3a] shadow-[0_1px_0_rgba(21,58,73,0.08)]",
  // Text-safe blue for secondary emphasis (white on #0A6E99: 5.7:1).
  secondary: "bg-brand-strong text-white hover:bg-[#085a7e]",
  outline: "border border-line-strong bg-white text-ink hover:border-ink hover:bg-brand-mist",
  ghost: "text-ink hover:bg-brand-mist",
  danger: "bg-danger text-white hover:bg-[#931c13]",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-6 text-[0.95rem]",
  lg: "h-14 px-8 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
