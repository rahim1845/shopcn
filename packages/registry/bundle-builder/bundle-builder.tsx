"use client";

/**
 * bundle-builder — "bought together" with a checkbox per product, one live
 * total and one button. Contract in ./context.json. The total is an estimate
 * in the shopper's browser; the cart on the server has the last word.
 */

import * as React from "react";
import type { Money, Product, Variant } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  title: "Buy together",
  thisItem: "This item",
  outOfStock: "Out of stock",
  total: (count: number) => `Total for ${count} item${count === 1 ? "" : "s"}`,
  saving: (percent: number) => `${percent}% off the set`,
  unlock: (more: number, percent: number) =>
    `Add ${more} more item${more === 1 ? "" : "s"} to save ${percent}%`,
  add: (count: number) => (count === 1 ? "Add 1 item to cart" : `Add ${count} items to cart`),
  busy: "Adding…",
  success: "Added to cart",
  error: "Nothing was added. Please try again.",
};

export interface BundleItem {
  product: Product;
  /** The exact variant that will be added. */
  variant: Variant;
  /** The product this page is about: always included. */
  required?: boolean;
  /** Start unticked. */
  defaultSelected?: boolean;
}

export interface BundleBuilderProps extends React.ComponentPropsWithoutRef<"section"> {
  items: BundleItem[];
  /** Percentage off once this many items are ticked. */
  discount?: { minItems: number; percent: number };
  onAdd?: (variants: Variant[]) => Promise<void> | void;
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

type Phase = "idle" | "busy" | "success" | "error";

export function BundleBuilder({
  items,
  discount,
  onAdd,
  loading = false,
  locale,
  labels: labelOverrides,
  className,
  ...rest
}: BundleBuilderProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();
  const [toggled, setToggled] = React.useState<Record<string, boolean>>({});
  const [phase, setPhase] = React.useState<Phase>("idle");
  const revert = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(revert.current), []);

  if (loading) {
    return (
      <section aria-busy="true" aria-label={labels.title} className={cn("space-y-4", className)} {...rest}>
        {[0, 1, 2].map((i) => (
          <div key={i} aria-hidden="true" className="flex gap-3">
            <div className="size-16 animate-pulse rounded-md bg-muted" />
            <div className="flex-1 space-y-2 pt-2">
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-4 w-1/4 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
        <div aria-hidden="true" className="h-10 animate-pulse rounded-md bg-muted" />
      </section>
    );
  }

  const isPicked = ({ variant, required, defaultSelected = true }: BundleItem) =>
    variant.availableForSale && (required || (toggled[variant.id] ?? defaultSelected));
  const picked = items.filter(isPicked);
  const count = picked.length;

  const currencyCode = items[0]?.variant.price.current.currencyCode ?? "USD";
  const full = picked.reduce((sum, item) => sum + item.variant.price.current.amount, 0);
  const discounted = discount !== undefined && count >= discount.minItems;
  const final = discounted ? Math.round((full * (100 - discount.percent)) / 100) : full;
  const money = (amount: number): Money => ({ amount, currencyCode });
  const canUnlock =
    discount !== undefined &&
    !discounted &&
    items.filter((item) => item.variant.availableForSale).length >= discount.minItems;

  const add = async () => {
    if (count === 0 || phase === "busy") return;
    clearTimeout(revert.current);
    setPhase("busy");
    try {
      await onAdd?.(picked.map((item) => item.variant));
      setPhase("success");
      revert.current = setTimeout(() => setPhase("idle"), 2500);
    } catch {
      setPhase("error");
    }
  };

  return (
    <section aria-labelledby={`${id}-title`} className={cn("space-y-4", className)} {...rest}>
      <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">
        {labels.title}
      </h2>

      <ul className="divide-y divide-border rounded-lg border border-border">
        {items.map((item) => {
          const { product, variant, required } = item;
          const soldOut = !variant.availableForSale;
          const image = variant.image ?? product.images[0];
          return (
            <li key={variant.id}>
              <label
                className={cn(
                  "flex items-center gap-3 p-3",
                  required || soldOut ? "cursor-default" : "cursor-pointer hover:bg-muted/50"
                )}
              >
                <input
                  type="checkbox"
                  checked={Boolean(isPicked(item))}
                  disabled={required || soldOut}
                  onChange={(event) => {
                    const { checked } = event.target;
                    setToggled((old) => ({ ...old, [variant.id]: checked }));
                    if (phase !== "busy") setPhase("idle");
                  }}
                  className="size-5 shrink-0 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
                {image ? (
                  <img
                    src={image.src}
                    alt=""
                    className={cn(
                      "size-16 shrink-0 rounded-md bg-muted object-cover transition-opacity motion-reduce:transition-none",
                      !isPicked(item) && "opacity-50"
                    )}
                  />
                ) : null}
                <span className="min-w-0 flex-1 text-sm">
                  <span className="line-clamp-2 font-medium">{product.title}</span>
                  <span className="text-muted-foreground">
                    {[required ? labels.thisItem : null, product.options.length > 0 ? variant.title : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                {soldOut ? (
                  <span className="shrink-0 text-sm text-muted-foreground">{labels.outOfStock}</span>
                ) : (
                  <Price value={variant.price} locale={locale} className="shrink-0 text-sm" />
                )}
              </label>
            </li>
          );
        })}
      </ul>

      <div role="status" className="flex items-end justify-between gap-4 text-sm">
        <span>
          <span className="block font-medium">{labels.total(count)}</span>
          {discounted ? (
            <span className="text-success">{labels.saving(discount.percent)}</span>
          ) : canUnlock ? (
            <span className="text-muted-foreground">{labels.unlock(discount.minItems - count, discount.percent)}</span>
          ) : null}
        </span>
        <Price
          value={{ current: money(final), compareAt: discounted ? money(full) : undefined }}
          locale={locale}
          className="text-base font-semibold"
        />
      </div>

      <div className="space-y-1.5">
        <button
          type="button"
          disabled={count === 0}
          aria-disabled={phase === "busy" || undefined}
          onClick={() => void add()}
          className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-disabled:opacity-80"
        >
          {phase === "busy" ? labels.busy : phase === "success" ? labels.success : labels.add(count)}
        </button>
        <p role="status" className={phase === "error" ? "text-sm text-destructive" : "sr-only"}>
          {phase === "error" ? labels.error : phase === "success" ? labels.success : ""}
        </p>
      </div>
    </section>
  );
}
