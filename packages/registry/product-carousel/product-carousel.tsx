"use client";

/**
 * product-carousel — one swipeable row of products. Contract in
 * ./context.json. The browser does the scrolling; the arrows only help. It
 * never moves on its own.
 */

import * as React from "react";
import type { Product } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/registry/product-card/product-card";

const DEFAULT_LABELS = {
  viewAll: "View all",
  previous: "Show previous products",
  next: "Show more products",
  loading: "Loading products",
};

export interface ProductCarouselProps extends Omit<React.ComponentPropsWithoutRef<"section">, "title"> {
  /** Says why these products are here: "Goes well with this", "Recently viewed". */
  title: string;
  products: Product[];
  hrefBase?: string;
  viewAllHref?: string;
  /** Card width in CSS units. Pick one that leaves the last card cut off. */
  itemWidth?: string;
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function ProductCarousel({
  title,
  products,
  hrefBase,
  viewAllHref,
  itemWidth = "11rem",
  loading = false,
  locale,
  labels: labelOverrides,
  className,
  ...rest
}: ProductCarouselProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const headingId = React.useId();
  const list = React.useRef<HTMLUListElement>(null);
  const [room, setRoom] = React.useState({ before: false, after: false });

  React.useEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      // scrollLeft runs negative on right-to-left pages.
      const at = Math.abs(el.scrollLeft);
      const before = at > 2;
      const after = at < el.scrollWidth - el.clientWidth - 2;
      setRoom((old) => (old.before === before && old.after === after ? old : { before, after }));
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [products, loading, itemWidth]);

  if (!loading && products.length === 0) return null;

  const page = (direction: 1 | -1) => {
    const el = list.current;
    if (!el) return;
    const sign = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollBy({ left: direction * sign * el.clientWidth * 0.8 });
  };

  const arrow = (direction: 1 | -1, label: string, enabled: boolean) => (
    <button
      type="button"
      aria-label={label}
      aria-disabled={!enabled || undefined}
      onClick={() => enabled && page(direction)}
      className="grid size-9 place-items-center rounded-full border border-input hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:opacity-40 aria-disabled:hover:bg-transparent"
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d={direction === 1 ? "m8 5 5 5-5 5" : "m12 5-5 5 5 5"} />
      </svg>
    </button>
  );

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={loading || undefined}
      className={cn("min-w-0 space-y-4", className)}
      {...rest}
    >
      <div className="flex min-h-9 items-center justify-between gap-4">
        <h2 id={headingId} className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          {viewAllHref ? (
            <a
              href={viewAllHref}
              className="rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {labels.viewAll}
            </a>
          ) : null}
          {room.before || room.after ? (
            <>
              {arrow(-1, labels.previous, room.before)}
              {arrow(1, labels.next, room.after)}
            </>
          ) : null}
        </div>
      </div>

      {loading ? <span role="status" className="sr-only">{labels.loading}</span> : null}
      <ul
        ref={list}
        // Padding keeps focus rings from being cut off by the scroll box.
        className="-m-1 flex snap-x snap-mandatory scroll-px-1 gap-4 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none] motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
      >
        {loading
          ? [0, 1, 2, 3].map((i) => (
              <li key={i} aria-hidden="true" className="shrink-0" style={{ width: itemWidth }}>
                <div className="aspect-[4/5] animate-pulse rounded-md bg-muted" />
                <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-muted" />
              </li>
            ))
          : products.map((product) => (
              <li key={product.id} className="shrink-0 snap-start" style={{ width: itemWidth }}>
                <ProductCard product={product} hrefBase={hrefBase} locale={locale} />
              </li>
            ))}
      </ul>
    </section>
  );
}
