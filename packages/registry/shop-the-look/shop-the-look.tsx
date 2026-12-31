"use client";

/**
 * shop-the-look — one styled photo with a marker on every product in it, and
 * the same products as a plain list. Contract in ./context.json.
 */

import * as React from "react";
import type { Image, Product } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  listTitle: "In this photo",
  marker: (title: string) => `Show ${title}`,
  view: "View product",
  outOfStock: "Out of stock",
  loading: "Loading look",
};

export interface LookItem {
  product: Product;
  /** Marker position as a percentage of the photo, from its top left. */
  x: number;
  y: number;
}

export interface ShopTheLookProps extends React.ComponentPropsWithoutRef<"section"> {
  image: Image;
  /** Two to six products; more markers than that hide the photo. */
  items: LookItem[];
  hrefBase?: string;
  imageAspect?: string;
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function ShopTheLook({
  image,
  items,
  hrefBase = "/products",
  imageAspect = "4 / 5",
  loading = false,
  locale,
  labels: labelOverrides,
  className,
  ...rest
}: ShopTheLookProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();
  const [open, setOpen] = React.useState<string | null>(null);
  const [hovered, setHovered] = React.useState<string | null>(null);
  const photo = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (open === null) return;
    const outside = (event: PointerEvent) => {
      if (!photo.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  if (loading) {
    return (
      <section aria-busy="true" aria-label={labels.loading} className={cn("space-y-4", className)} {...rest}>
        <div aria-hidden="true" className="animate-pulse rounded-lg bg-muted" style={{ aspectRatio: imageAspect }} />
        <div aria-hidden="true" className="h-12 animate-pulse rounded-md bg-muted" />
        <div aria-hidden="true" className="h-12 animate-pulse rounded-md bg-muted" />
      </section>
    );
  }

  const active = items.find((item) => item.product.id === open);
  const available = (product: Product) => product.variants.some((v) => v.availableForSale);

  return (
    <section aria-labelledby={`${id}-title`} className={cn("space-y-4", className)} {...rest}>
      <div
        ref={photo}
        // Marker positions belong to the photo, so they are not mirrored.
        dir="ltr"
        className="relative overflow-hidden rounded-lg bg-muted"
        style={{ aspectRatio: imageAspect }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open !== null) {
            event.stopPropagation();
            document.getElementById(`${id}-${open}`)?.focus();
            setOpen(null);
          }
        }}
      >
        <img src={image.src} alt={image.alt} className="size-full object-cover" />
        {items.map(({ product, x, y }) => {
          const isOpen = open === product.id;
          return (
            <button
              key={product.id}
              id={`${id}-${product.id}`}
              type="button"
              aria-label={labels.marker(product.title)}
              aria-expanded={isOpen}
              aria-controls={isOpen ? `${id}-card` : undefined}
              onClick={() => setOpen(isOpen ? null : product.id)}
              className="group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline-none"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-full bg-background shadow-md ring-1 ring-foreground/15 transition-transform group-hover:scale-125 group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 motion-reduce:transition-none",
                  (isOpen || hovered === product.id) && "scale-125"
                )}
              >
                <span className={cn("size-2 rounded-full", isOpen ? "bg-primary" : "bg-foreground")} />
              </span>
            </button>
          );
        })}

        {active ? (
          <div
            id={`${id}-card`}
            dir="auto"
            // Opens in the half of the photo the marker isn't in.
            className={cn(
              "absolute inset-x-3 flex items-center gap-3 rounded-md bg-background p-2.5 text-foreground shadow-lg",
              active.y > 60 ? "top-3" : "bottom-3"
            )}
          >
            {active.product.images[0] ? (
              <img src={active.product.images[0].src} alt="" className="size-14 shrink-0 rounded object-cover" />
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{active.product.title}</p>
              <Price value={active.product.priceRange} rangeStyle="short" locale={locale} className="text-sm" />
            </div>
            <a
              href={`${hrefBase}/${active.product.handle}`}
              className="inline-flex h-9 shrink-0 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {labels.view}
            </a>
          </div>
        ) : null}
      </div>

      <div>
        <h2 id={`${id}-title`} className="text-sm font-semibold">
          {labels.listTitle}
        </h2>
        <ul className="mt-1 divide-y divide-border">
          {items.map(({ product }) => (
            <li key={product.id}>
              <a
                href={`${hrefBase}/${product.handle}`}
                onMouseEnter={() => setHovered(product.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(product.id)}
                onBlur={() => setHovered(null)}
                className="group/row flex items-center justify-between gap-4 rounded-sm py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="min-w-0 truncate font-medium group-hover/row:underline group-hover/row:underline-offset-4">
                  {product.title}
                </span>
                {available(product) ? (
                  <Price value={product.priceRange} rangeStyle="short" locale={locale} className="shrink-0" />
                ) : (
                  <span className="shrink-0 text-muted-foreground">{labels.outOfStock}</span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
