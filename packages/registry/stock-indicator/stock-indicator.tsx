"use client";

/**
 * stock-indicator — honest availability messaging. Contract in ./context.json.
 */

import type * as React from "react";
import type { StockStatus, Variant } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  inStock: "In stock",
  lowStock: (count?: number) => (count !== undefined ? `Only ${count} left` : "Low stock"),
  outOfStock: "Out of stock",
  backorder: "Available on backorder",
  preorder: "Available for preorder",
  expected: (date: string) => `Expected ${date}`,
};

export interface StockIndicatorProps extends React.ComponentPropsWithoutRef<"p"> {
  /** Preferred input: availability derives from the variant. */
  variant?: Variant | null;
  /** Explicit override when no Variant is at hand. */
  status?: StockStatus;
  /** Real stock count — the component NEVER invents one. */
  quantity?: number;
  /** ISO date for backorder/preorder expectations. */
  expectedDate?: string;
  loading?: boolean;
  /** BCP-47 locale. Defaults to en-US so server and browser render the same text. */
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

const DOT: Record<StockStatus, string> = {
  in_stock: "bg-success",
  low_stock: "bg-warning",
  out_of_stock: "bg-muted-foreground",
  backorder: "bg-muted-foreground",
  preorder: "bg-muted-foreground",
};

export function StockIndicator({
  variant,
  status,
  quantity,
  expectedDate,
  loading = false,
  locale = "en-US",
  labels: labelOverrides,
  className,
  ...rest
}: StockIndicatorProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <p
        aria-hidden="true"
        className={cn("inline-block h-4 w-20 animate-pulse rounded bg-muted", className)}
        {...rest}
      />
    );
  }

  // Variant wins; fall back to explicit props; nothing → render nothing.
  let resolved: StockStatus | undefined = status;
  let count = quantity;
  if (variant) {
    resolved = variant.stockStatus ?? (variant.availableForSale ? "in_stock" : "out_of_stock");
    count = variant.quantityAvailable ?? quantity;
  }
  if (!resolved) return null;

  const text =
    resolved === "in_stock"
      ? labels.inStock
      : resolved === "low_stock"
        ? labels.lowStock(count)
        : resolved === "out_of_stock"
          ? labels.outOfStock
          : resolved === "backorder"
            ? labels.backorder
            : labels.preorder;

  const showDate =
    (resolved === "backorder" || resolved === "preorder") && expectedDate !== undefined &&
    !Number.isNaN(Date.parse(expectedDate));

  return (
    <p
      role="status"
      className={cn(
        "inline-flex items-center gap-1.5 text-sm",
        resolved === "out_of_stock" && "text-muted-foreground",
        className
      )}
      {...rest}
    >
      <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", DOT[resolved])} />
      {text}
      {showDate ? (
        <time dateTime={expectedDate} className="text-xs text-muted-foreground">
          {labels.expected(
            new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(expectedDate))
          )}
        </time>
      ) : null}
    </p>
  );
}
