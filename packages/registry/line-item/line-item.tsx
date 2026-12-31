"use client";

/**
 * line-item — one cart/order row. Contract in ./context.json.
 * Renders a <li>; parents own the labeled <ul> and the subtotal live region.
 */

import type * as React from "react";
import type { LineItem as LineItemValue } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  decrease: (title: string) => `Decrease quantity of ${title}`,
  increase: (title: string) => `Increase quantity of ${title}`,
  quantity: (quantity: number) => `Quantity: ${quantity}`,
  quantityReadOnly: (quantity: number) => `Qty ${quantity}`,
  remove: (title: string) => `Remove ${title}`,
};

export interface LineItemProps extends React.ComponentPropsWithoutRef<"li"> {
  line: LineItemValue;
  /** Omit BOTH callbacks for read-only rows (order review/confirmation). */
  onQuantityChange?: (lineId: string, quantity: number) => void;
  onRemove?: (lineId: string) => void;
  /** True while a mutation for this line is in flight. */
  updating?: boolean;
  /** Adds the emphasized line total (page contexts; drawers omit). */
  showLineTotal?: boolean;
  /** Skeleton row. */
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

const controlCls =
  "inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-input text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-50";

export function LineItem({
  line,
  onQuantityChange,
  onRemove,
  updating = false,
  showLineTotal = false,
  loading = false,
  locale,
  labels: labelOverrides,
  className,
  ...rest
}: LineItemProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const editable = Boolean(onQuantityChange || onRemove);
  const guard = (fn: () => void) => () => {
    if (!updating) fn();
  };

  if (loading) {
    return (
      <li aria-hidden="true" className={cn("flex gap-3 py-4", className)} {...rest}>
        <div className="size-16 shrink-0 animate-pulse rounded-md bg-muted" />
        <div className="flex-1 space-y-2 pt-1">
          <div className="h-3.5 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        </div>
      </li>
    );
  }

  return (
    <li className={cn("flex gap-3 py-4", className)} {...rest}>
      {line.image ? (
        <img
          src={line.image.src}
          alt={line.image.alt}
          className="size-16 shrink-0 rounded-md border border-border object-cover"
        />
      ) : (
        <div aria-hidden="true" className="size-16 shrink-0 rounded-md bg-muted" />
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-sm font-medium">{line.title}</p>
        {line.variantTitle ? (
          <p className="text-xs text-muted-foreground">{line.variantTitle}</p>
        ) : null}

        <div className="mt-auto flex items-center gap-1.5">
          {editable ? (
            <>
              <button
                type="button"
                className={controlCls}
                aria-label={labels.decrease(line.title)}
                aria-disabled={updating || line.quantity <= 1 || undefined}
                onClick={guard(() => {
                  if (line.quantity > 1) onQuantityChange?.(line.id, line.quantity - 1);
                })}
              >
                −
              </button>
              <span className="min-w-6 shrink-0 text-center text-sm tabular-nums">
                <span className="sr-only">{labels.quantity(line.quantity)}</span>
                <span aria-hidden="true">{line.quantity}</span>
              </span>
              <button
                type="button"
                className={controlCls}
                aria-label={labels.increase(line.title)}
                aria-disabled={updating || undefined}
                onClick={guard(() => onQuantityChange?.(line.id, line.quantity + 1))}
              >
                +
              </button>
              {onRemove ? (
                <button
                  type="button"
                  className="ms-2 min-w-0 truncate text-xs text-muted-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-50"
                  aria-disabled={updating || undefined}
                  onClick={guard(() => onRemove(line.id))}
                >
                  {labels.remove(line.title)}
                </button>
              ) : null}
            </>
          ) : (
            <span className="text-xs text-muted-foreground">
              {labels.quantityReadOnly(line.quantity)}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col items-end gap-1 text-end">
        <Price
          value={
            line.compareAtUnitPrice
              ? { current: line.unitPrice, compareAt: line.compareAtUnitPrice }
              : line.unitPrice
          }
          locale={locale}
          className="text-sm"
        />
        {showLineTotal ? (
          <Price value={line.lineTotal} locale={locale} className="text-sm font-semibold" />
        ) : null}
      </div>
    </li>
  );
}
