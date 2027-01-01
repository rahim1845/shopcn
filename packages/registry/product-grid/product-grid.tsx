/**
 * product-grid — listing surface. Contract in ./context.json.
 * Static composition; server-component friendly.
 */

import type * as React from "react";
import type { Image, Product } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/registry/product-card/product-card";

const DEFAULT_LABELS = {
  list: "Products",
  count: (n: number) => `${n} product${n === 1 ? "" : "s"}`,
  empty: "No products found.",
};

const MOBILE_COLS: Record<number, string> = { 1: "grid-cols-1", 2: "grid-cols-2" };
const DESKTOP_COLS: Record<number, string> = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

export interface ProductGridProps extends React.ComponentPropsWithoutRef<"div"> {
  products: Product[];
  /** Forwarded to each product-card. */
  hrefBase?: string;
  /** A second photo to show on hover, per product. */
  hoverImage?: (product: Product) => Image | undefined;
  locale?: string;
  /** Result count shown above the grid. */
  totalCount?: number;
  columns?: { mobile?: 1 | 2; desktop?: 2 | 3 | 4 };
  /** Rendered inside the empty state (e.g. a clear-filters button). */
  emptyAction?: React.ReactNode;
  loading?: boolean;
  skeletonCount?: number;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function ProductGrid({
  products,
  hrefBase,
  hoverImage,
  locale,
  totalCount,
  columns,
  emptyAction,
  loading = false,
  skeletonCount = 6,
  labels: labelOverrides,
  className,
  ...rest
}: ProductGridProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const gridCls = cn(
    "grid list-none gap-x-4 gap-y-8 p-0",
    MOBILE_COLS[columns?.mobile ?? 2],
    DESKTOP_COLS[columns?.desktop ?? 3]
  );

  if (loading) {
    return (
      <div aria-busy="true" className={className} {...rest}>
        <ul className={gridCls} aria-label={labels.list}>
          {Array.from({ length: skeletonCount }, (_, i) => (
            <li key={i}>
              <ProductCard product={PLACEHOLDER} loading />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className={cn("flex flex-col items-start gap-3 py-8", className)} {...rest}>
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
        {emptyAction}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-4", className)} {...rest}>
      {totalCount !== undefined ? (
        <p className="text-sm text-muted-foreground">{labels.count(totalCount)}</p>
      ) : null}
      <ul className={gridCls} aria-label={labels.list}>
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} hrefBase={hrefBase} hoverImage={hoverImage?.(product)} locale={locale} />
          </li>
        ))}
      </ul>
    </div>
  );
}

const PLACEHOLDER: Product = {
  id: "skeleton",
  title: "",
  handle: "",
  images: [],
  options: [],
  variants: [],
  priceRange: {
    min: { amount: 0, currencyCode: "USD" },
    max: { amount: 0, currencyCode: "USD" },
  },
};
