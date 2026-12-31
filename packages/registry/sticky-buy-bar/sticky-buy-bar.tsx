"use client";

/**
 * sticky-buy-bar — keeps price and add to cart within thumb reach once the
 * page's own button has scrolled away. Contract in ./context.json. Never two
 * buy buttons on screen at once.
 */

import * as React from "react";
import type { Product, Variant } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { AddToCartButton } from "@/registry/add-to-cart-button/add-to-cart-button";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  region: "Quick buy",
  choose: "Choose options",
};

export interface StickyBuyBarProps extends Omit<React.ComponentPropsWithoutRef<"div">, "role"> {
  product: Product;
  /** The variant picked on the page, or null until the choice is complete. */
  variant: Variant | null;
  /** The page's own add-to-cart area. The bar shows while this is off screen. */
  watch: React.RefObject<HTMLElement | null>;
  onAdd?: (variant: Variant) => Promise<void> | void;
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function StickyBuyBar({
  product,
  variant,
  watch,
  onAdd,
  loading = false,
  locale,
  labels: labelOverrides,
  className,
  ...rest
}: StickyBuyBarProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const bar = React.useRef<HTMLDivElement>(null);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    const target = watch.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => entry && setShown(!entry.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, [watch, loading]);

  // Tabbing to something underneath must not leave it hidden behind the bar.
  React.useEffect(() => {
    const el = bar.current;
    if (!shown || !el || getComputedStyle(el).position !== "fixed") return;
    const root = document.documentElement;
    const before = root.style.scrollPaddingBottom;
    root.style.scrollPaddingBottom = `${el.offsetHeight + 8}px`;
    return () => {
      root.style.scrollPaddingBottom = before;
    };
  }, [shown]);

  if (loading) return null;

  const image = variant?.image ?? product.images[0];
  const optionsLeft = variant === null && product.options.length > 0;

  return (
    <div
      ref={bar}
      role="region"
      aria-label={labels.region}
      // Off screen means out of the tab order too.
      inert={!shown}
      className={cn(
        "@container fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] text-foreground transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none",
        shown ? "visible translate-y-0" : "invisible translate-y-full",
        className
      )}
      {...rest}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
        {image ? (
          <img src={image.src} alt="" className="size-11 shrink-0 rounded-md bg-muted object-cover" />
        ) : null}
        <div className="min-w-0 flex-1 text-sm">
          <p className="truncate font-medium">{product.title}</p>
          <p className="flex items-baseline gap-2 overflow-hidden whitespace-nowrap">
            <Price value={variant?.price ?? product.priceRange} rangeStyle="short" locale={locale} className="shrink-0 flex-nowrap" />
            {variant && product.options.length > 0 ? (
              <span className="truncate text-muted-foreground">{variant.title}</span>
            ) : null}
          </p>
        </div>
        <div className="w-36 shrink-0 @xl:w-48">
          {optionsLeft ? (
            <button
              type="button"
              onClick={() => {
                const target = watch.current;
                target?.scrollIntoView({ block: "center" });
                target?.focus({ preventScroll: true });
              }}
              className="h-10 w-full rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {labels.choose}
            </button>
          ) : (
            <AddToCartButton variant={variant} onAdd={onAdd} className="px-3" />
          )}
        </div>
      </div>
    </div>
  );
}
