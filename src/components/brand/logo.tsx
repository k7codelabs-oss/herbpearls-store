import Image from "next/image";
import { cn } from "@/lib/utils";

/*
 * Logos are the original artwork, exported from the brand guideline PDFs
 * (vector → 5x PNG with transparent background). Rules followed here:
 *  - original aspect ratio, never recoloured, outlined or shadowed
 *  - full-colour on white; reversed white only on the sampled brand blue
 *  - minimum widths: Herbpearls 200px, Dard Kash 180px (digital)
 *  - clear space x = 1/4 of logo height on every side (callers add padding)
 */

const HP = { w: 1900, h: 1355, min: 200 };
const DK = { w: 1900, h: 1185, min: 180 };

type Props = {
  /** Rendered width in px. Values below the brand minimum are raised to it. */
  width?: number;
  /** Shrink to fit narrow containers (never below the brand minimum width). */
  fluid?: boolean;
  variant?: "color" | "white";
  /** Above the fold (e.g. the header): load immediately at high priority. */
  priority?: boolean;
  className?: string;
};

export function HerbpearlsLogo({ width = HP.min, variant = "color", priority, fluid, className }: Props) {
  const w = Math.max(width, HP.min);
  return (
    <Image
      src={`/brand/herbpearls-logo-${variant}.png`}
      alt="Herbpearls Remedies"
      width={w}
      height={Math.round((w * HP.h) / HP.w)}
      loading={priority ? "eager" : undefined}
      fetchPriority={priority ? "high" : undefined}
      sizes={fluid ? `(max-width: ${w + 80}px) 90vw, ${w}px` : `${w}px`}
      className={cn("h-auto max-w-none select-none", className)}
      style={fluid ? { width: "100%", maxWidth: w, minWidth: HP.min } : { width: w }}
      draggable={false}
    />
  );
}

export function DardKashLogo({ width = DK.min, variant = "color", priority, fluid, className }: Props) {
  const w = Math.max(width, DK.min);
  return (
    <Image
      src={`/brand/dardkash-logo-${variant}.png`}
      alt="Dard Kash"
      width={w}
      height={Math.round((w * DK.h) / DK.w)}
      loading={priority ? "eager" : undefined}
      fetchPriority={priority ? "high" : undefined}
      sizes={fluid ? `(max-width: ${w + 80}px) 90vw, ${w}px` : `${w}px`}
      className={cn("h-auto max-w-none select-none", className)}
      style={fluid ? { width: "100%", maxWidth: w, minWidth: DK.min } : { width: w }}
      draggable={false}
    />
  );
}

/** Clear space (x = ¼ of the logo height) for a logo rendered at `width`. */
export function logoClearSpace(brand: "herbpearls" | "dardkash", width: number) {
  const r = brand === "herbpearls" ? HP : DK;
  return Math.round(((Math.max(width, r.min) * r.h) / r.w) / 4);
}
