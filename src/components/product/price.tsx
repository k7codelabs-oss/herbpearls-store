import { cn, discountPercent, formatPrice } from "@/lib/utils";

export function Price({
  price,
  mrp,
  size = "md",
  prefix,
  className,
}: {
  price: number;
  mrp: number;
  size?: "sm" | "md" | "lg";
  prefix?: string;
  className?: string;
}) {
  const off = discountPercent(price, mrp);
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2.5 gap-y-1", className)}>
      <span
        className={cn(
          "tabular font-medium text-ink",
          size === "lg" && "text-3xl font-normal",
          size === "md" && "text-lg",
          size === "sm" && "text-base",
        )}
      >
        {prefix && <span className="mr-1 text-[0.8em] font-normal text-ink-soft">{prefix}</span>}
        {formatPrice(price)}
      </span>
      {off > 0 && (
        <>
          <span className={cn("tabular text-ink-faint line-through", size === "lg" ? "text-lg" : "text-sm")}>
            <span className="sr-only">MRP </span>
            {formatPrice(mrp)}
          </span>
          {/* Orange used sparingly: one small highlight, dark text on a light tint for contrast */}
          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-ink">{off}% off</span>
        </>
      )}
    </p>
  );
}
