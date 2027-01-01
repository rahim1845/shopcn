"use client";

/**
 * sold-out-dissolve — the photo drifts away when the last one sells, and the
 * space it leaves offers a way back. Contract in ./context.json.
 */

import * as React from "react";
import type { Product } from "@/lib/commerce-types";
import { playPieces, useIntensity } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  soldOut: "Sold out",
  notify: "Notify me",
  notified: "We'll let you know",
  announceSoldOut: (title: string) => `${title} just sold out`,
  announceBack: (title: string) => `${title} is back in stock`,
};

export interface SoldOutDissolveProps extends Omit<React.ComponentPropsWithoutRef<"article">, "children"> {
  product: Product;
  /** Defaults to what the variants say. Flip it live when stock runs out. */
  soldOut?: boolean;
  hrefBase?: string;
  /** Shows the "tell me" button in the sold-out state. */
  onNotify?: (product: Product) => void;
  notified?: boolean;
  imageAspect?: string;
  locale?: string;
  loading?: boolean;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for still. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function SoldOutDissolve({
  product,
  soldOut = product.variants.every((variant) => !variant.availableForSale),
  hrefBase = "/products",
  onNotify,
  notified = false,
  imageAspect = "1 / 1",
  locale,
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
  ...rest
}: SoldOutDissolveProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const intensity = useIntensity(wanted);
  const photo = React.useRef<HTMLImageElement>(null);
  const was = React.useRef(soldOut);
  const [said, setSaid] = React.useState("");
  const message = soldOut ? labels.announceSoldOut(product.title) : labels.announceBack(product.title);

  React.useEffect(() => {
    if (was.current === soldOut) return;
    was.current = soldOut;
    setSaid(message);
    const el = photo.current;
    if (!el || intensity === "none") return;
    // Only the pieces move; the faint photo underneath is already in place.
    return playPieces(el, soldOut ? "out" : "in", intensity, () => {});
  }, [soldOut, intensity, message]);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("space-y-3", className)}>
        <div className="w-full animate-pulse rounded-2xl bg-muted" style={{ aspectRatio: imageAspect }} />
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/4 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  const image = product.featuredImage ?? product.images[0];
  return (
    <article className={cn("space-y-3", className)} {...rest}>
      <div className="relative w-full rounded-2xl bg-muted" style={{ aspectRatio: imageAspect }}>
        {image ? (
          <img
            ref={photo}
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            className={cn(
              "absolute inset-0 size-full rounded-2xl object-cover transition-opacity duration-700 motion-reduce:transition-none",
              soldOut && "opacity-15 grayscale"
            )}
          />
        ) : null}
        {soldOut ? (
          <div className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-3 p-4 text-center transition-opacity delay-600 duration-500 motion-reduce:transition-none motion-safe:starting:opacity-0">
            <p className="text-lg font-semibold tracking-tight">{labels.soldOut}</p>
            {onNotify ? (
              <button
                type="button"
                aria-disabled={notified || undefined}
                onClick={() => !notified && onNotify(product)}
                className="min-h-10 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-disabled:bg-background aria-disabled:text-foreground"
              >
                {notified ? labels.notified : labels.notify}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="space-y-1">
        <h3 className="text-sm font-medium leading-snug">
          <a href={`${hrefBase}/${product.handle}`} className="rounded-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {product.title}
          </a>
        </h3>
        <Price value={product.priceRange} rangeStyle="short" locale={locale} className={cn("text-sm", soldOut && "text-muted-foreground")} />
      </div>
      <span role="status" className="sr-only">
        {said}
      </span>
    </article>
  );
}
