"use client";

import { Minus, Plus } from "lucide-react";
import { commerce } from "@/lib/site";
import { cn } from "@/lib/utils";

export function QuantityStepper({
  value,
  onChange,
  max = commerce.maxQuantityPerItem,
  label,
  size = "md",
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
  /** e.g. "Quantity of Dard Kash Oil 100 ml" */
  label: string;
  size?: "sm" | "md";
}) {
  const limit = Math.max(1, Math.min(max, commerce.maxQuantityPerItem));
  const btn =
    "grid place-items-center rounded-full text-ink transition-colors hover:bg-brand-mist disabled:opacity-40 disabled:hover:bg-transparent";
  const dim = size === "sm" ? "size-9" : "size-11";
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex items-center rounded-full border border-line-strong bg-white p-0.5", size === "sm" ? "h-10" : "h-12")}
    >
      <button type="button" className={cn(btn, dim)} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Minus className="size-4" aria-hidden />
      </button>
      <output aria-live="polite" className={cn("tabular text-center font-medium", size === "sm" ? "w-7 text-sm" : "w-9")}>
        {value}
      </output>
      <button type="button" className={cn(btn, dim)} onClick={() => onChange(value + 1)} disabled={value >= limit} aria-label="Increase quantity">
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
