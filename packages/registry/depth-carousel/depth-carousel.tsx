"use client";

/**
 * depth-carousel — products on a curve; the one in the middle comes forward.
 * Contract in ./context.json.
 */

import * as React from "react";
import type { Product } from "@/lib/commerce-types";
import { useIntensity, useSnapTrack } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  previous: "Previous product",
  next: "Next product",
  position: (at: number, total: number) => `${at} of ${total}`,
  loading: "Loading products",
};

export interface DepthCarouselProps extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  /** Names the row for screen readers: "New this week". */
  label: string;
  products: Product[];
  /** Which product starts in the middle. */
  defaultIndex?: number;
  hrefBase?: string;
  /** Card width in CSS units. */
  itemWidth?: string;
  locale?: string;
  loading?: boolean;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for flat. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function DepthCarousel({
  label,
  products,
  defaultIndex = 0,
  hrefBase = "/products",
  itemWidth = "13rem",
  locale,
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
  ...rest
}: DepthCarouselProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const intensity = useIntensity(wanted);
  const track = React.useRef<HTMLUListElement>(null);

  const { index, go } = useSnapTrack(track, {
    count: loading ? 0 : products.length,
    start: defaultIndex,
    intensity,
    onFrame: (item, distance) => {
      const card = item.firstElementChild as HTMLElement | null;
      if (!card) return;
      const away = Math.min(2, Math.abs(distance));
      const near = Math.max(-1, Math.min(1, distance));
      item.style.zIndex = String(10 - Math.round(away * 4));
      if (intensity === "none") {
        card.style.transform = "";
        return;
      }
      const bold = intensity === "bold";
      // Side cards turn toward the middle and tuck in behind it.
      const turn = near * (bold ? -48 : -24);
      const pull = -distance * (bold ? 26 : 12);
      const back = -away * (bold ? 150 : 80);
      card.style.transform = `perspective(900px) translate3d(${pull}%, 0, ${back}px) rotateY(${turn}deg)`;
    },
  });

  if (loading) {
    return (
      <section aria-label={label} aria-busy="true" className={cn("flex justify-center gap-4 overflow-hidden", className)}>
        <span role="status" className="sr-only">{labels.loading}</span>
        {[0, 1, 2].map((i) => (
          <div key={i} aria-hidden="true" className={cn("shrink-0 space-y-3", i !== 1 && "scale-90")} style={{ width: itemWidth }}>
            <div className="aspect-[4/5] animate-pulse rounded-2xl bg-muted" />
            <div className="mx-auto h-4 w-2/3 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </section>
    );
  }
  if (products.length === 0) return null;

  const arrow = (to: number, name: string, path: string) => (
    <button
      type="button"
      aria-label={name}
      aria-disabled={to < 0 || to >= products.length || undefined}
      onClick={() => go(to)}
      className="grid size-10 place-items-center rounded-full bg-muted hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:opacity-40"
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </button>
  );

  return (
    <section aria-label={label} className={cn("min-w-0 space-y-4", className)} {...rest}>
      <ul
        ref={track}
        className="relative flex cursor-grab select-none snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ paddingInline: `calc(50% - ${itemWidth} / 2)` }}
      >
        {products.map((product, i) => {
          const image = product.featuredImage ?? product.images[0];
          return (
            <li key={product.id} className="relative shrink-0 snap-center px-2" style={{ width: itemWidth }}>
              <a
                href={`${hrefBase}/${product.handle}`}
                aria-current={i === index || undefined}
                // A side card first comes to the middle, like picking it up.
                onClick={(event) => {
                  if (i === index || event.metaKey || event.ctrlKey || event.shiftKey) return;
                  event.preventDefault();
                  go(i);
                }}
                className="group block rounded-2xl focus-visible:outline-none"
              >
                <span className="block aspect-[4/5] overflow-hidden rounded-2xl bg-muted group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background">
                  {image ? <img src={image.src} alt="" width={image.width} height={image.height} className="size-full object-cover" /> : null}
                </span>
                <span
                  className={cn(
                    "mt-3 flex flex-col items-center gap-0.5 text-center text-sm transition-opacity duration-300 motion-reduce:transition-none",
                    i !== index && "opacity-0 group-focus-visible:opacity-100"
                  )}
                >
                  <span className="line-clamp-1 font-medium">{product.title}</span>
                  <Price value={product.priceRange} rangeStyle="short" locale={locale} />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      {products.length > 1 ? (
        <div className="flex items-center justify-center gap-4">
          {arrow(index - 1, labels.previous, "m12 5-5 5 5 5")}
          <p role="status" className="min-w-14 text-center text-sm tabular-nums text-muted-foreground">
            {labels.position(index + 1, products.length)}
          </p>
          {arrow(index + 1, labels.next, "m8 5 5 5-5 5")}
        </div>
      ) : null}
    </section>
  );
}
