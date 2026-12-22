import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Product image. Uses the first uploaded photo when one exists; otherwise an
 * illustrated bottle in the brand palette, so the store looks finished before
 * photography is ready. Photos go in /public/products and are listed in the
 * product's `images` field.
 */
export function ProductVisual({
  name,
  images,
  sizeLabel,
  uid,
  priority,
  sizes = "(min-width: 1024px) 40vw, 90vw",
  className,
}: {
  name: string;
  images: string[];
  sizeLabel?: string;
  /** unique per rendered instance, for SVG gradient ids */
  uid: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  if (images[0]) {
    return (
      <div className={cn("relative aspect-square overflow-hidden bg-brand-mist", className)}>
        <Image src={images[0]} alt={name} fill sizes={sizes} priority={priority} className="object-contain" />
      </div>
    );
  }
  return (
    <div className={cn("relative aspect-square overflow-hidden bg-brand-mist", className)}>
      <BottleIllustration uid={uid} sizeLabel={sizeLabel} title={`${name} illustration`} />
    </div>
  );
}

function BottleIllustration({ uid, sizeLabel, title }: { uid: string; sizeLabel?: string; title: string }) {
  const id = (s: string) => `${uid}-${s}`;
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={title} className="absolute inset-0 size-full">
      <defs>
        <linearGradient id={id("blue")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#00a0c6" />
          <stop offset="1" stopColor="#1d6fae" />
        </linearGradient>
        <linearGradient id={id("warm")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ef5b22" />
          <stop offset="1" stopColor="#f5981d" />
        </linearGradient>
        <linearGradient id={id("glass")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a3b10" />
          <stop offset="0.35" stopColor="#b8651f" />
          <stop offset="0.6" stopColor="#c97a2c" />
          <stop offset="1" stopColor="#6b320c" />
        </linearGradient>
        <linearGradient id={id("oil")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5b54a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#d9862d" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={id("shine")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id("shadow")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#153a49" stopOpacity="0.22" />
          <stop offset="1" stopColor="#153a49" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* circular sweep, echoing the Herbpearls mark */}
      <circle cx="200" cy="200" r="150" fill="#fff" />
      <path d="M86 268 A130 130 0 0 0 318 252" fill="none" stroke={`url(#${id("warm")})`} strokeWidth="10" strokeLinecap="round" />
      <path d="M300 112 A130 130 0 0 0 92 150" fill="none" stroke={`url(#${id("blue")})`} strokeWidth="6" strokeLinecap="round" opacity="0.9" />
      <circle cx="312" cy="98" r="9" fill={`url(#${id("blue")})`} />

      {/* floor shadow */}
      <ellipse cx="200" cy="334" rx="72" ry="10" fill={`url(#${id("shadow")})`} />

      {/* cap */}
      <rect x="171" y="58" width="58" height="50" rx="8" fill="#153a49" />
      <rect x="171" y="58" width="58" height="10" rx="5" fill="#25556a" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={177 + i * 9} y="72" width="3" height="30" rx="1.5" fill="#0f2d3a" />
      ))}
      {/* neck */}
      <rect x="179" y="106" width="42" height="16" fill={`url(#${id("glass")})`} />

      {/* bottle body */}
      <path
        d="M179 120 C179 138 140 142 140 172 L140 312 C140 324 148 330 160 330 L240 330 C252 330 260 324 260 312 L260 172 C260 142 221 138 221 120 Z"
        fill={`url(#${id("glass")})`}
      />
      <path d="M146 196 L254 196 L254 312 C254 320 248 324 240 324 L160 324 C152 324 146 320 146 312 Z" fill={`url(#${id("oil")})`} />
      <rect x="150" y="170" width="10" height="140" rx="5" fill={`url(#${id("shine")})`} opacity="0.7" />

      {/* label */}
      <rect x="152" y="200" width="96" height="104" rx="6" fill="#fff" />
      <rect x="152" y="200" width="96" height="22" rx="6" fill={`url(#${id("blue")})`} />
      <rect x="152" y="214" width="96" height="8" fill={`url(#${id("blue")})`} />
      {/* drop mark */}
      <path d="M200 232 C200 232 186 248 186 257 A14 14 0 0 0 214 257 C214 248 200 232 200 232 Z" fill={`url(#${id("blue")})`} />
      <circle cx="200" cy="257" r="6" fill={`url(#${id("warm")})`} />
      <text x="200" y="285" textAnchor="middle" fontFamily="var(--font-ubuntu), sans-serif" fontSize="8.5" fontWeight="500" letterSpacing="1.4" fill="#153a49">
        AYURVEDIC OIL
      </text>
      {sizeLabel && (
        <text x="200" y="297" textAnchor="middle" fontFamily="var(--font-ubuntu), sans-serif" fontSize="8" fill="#4a6370">
          {sizeLabel}
        </text>
      )}
    </svg>
  );
}
