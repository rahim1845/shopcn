/**
 * order-summary — cost breakdown block. Contract in ./context.json.
 * No state; server-component friendly unless announceChanges is used.
 */

import type * as React from "react";
import type { CostBreakdown } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  summary: "Order summary",
  subtotal: "Subtotal",
  discount: "Discount",
  shipping: "Shipping",
  tax: "Tax",
  total: "Total",
  pending: "Calculated at checkout",
};

export interface OrderSummaryProps extends React.ComponentPropsWithoutRef<"div"> {
  cost: CostBreakdown;
  /** Show the visible "Order summary" heading. */
  showHeading?: boolean;
  /** Wrap in a polite live region (cart contexts where totals change). */
  announceChanges?: boolean;
  /** Skeleton rows. */
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function OrderSummary({
  cost,
  showHeading = false,
  announceChanges = false,
  loading = false,
  locale,
  labels: labelOverrides,
  className,
  ...rest
}: OrderSummaryProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <div
        role="group"
        aria-label={labels.summary}
        aria-busy="true"
        className={cn("space-y-3", className)}
        {...rest}
      >
        {[0, 1, 2].map((i) => (
          <div key={i} aria-hidden="true" className="flex justify-between gap-4">
            <div className="h-4 w-20 animate-pulse rounded bg-muted" />
            <div className="h-4 w-14 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  const negative = (amount: number) => ({
    amount: -Math.abs(amount),
    currencyCode: cost.subtotal.currencyCode,
  });

  const row = "flex items-baseline justify-between gap-4 text-sm";

  return (
    <div
      role="group"
      aria-label={labels.summary}
      aria-live={announceChanges ? "polite" : undefined}
      className={cn("space-y-1", className)}
      {...rest}
    >
      {showHeading ? (
        <p className="mb-2 text-base font-semibold tracking-tight">{labels.summary}</p>
      ) : null}
      <dl className="space-y-2">
        <div className={row}>
          <dt className="text-muted-foreground">{labels.subtotal}</dt>
          <dd>
            <Price value={cost.subtotal} locale={locale} />
          </dd>
        </div>

        {(cost.discounts ?? []).map((discount, index) => (
          <div key={discount.code ?? `${discount.label}-${index}`} className={row}>
            <dt className="text-muted-foreground">
              {labels.discount}
              {discount.code ? (
                <span className="ms-1.5 rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                  {discount.code}
                </span>
              ) : (
                <span className="ms-1.5 text-xs">({discount.label})</span>
              )}
            </dt>
            <dd className="text-success">
              <Price value={negative(discount.amount.amount)} locale={locale} />
            </dd>
          </div>
        ))}

        <div className={row}>
          <dt className="text-muted-foreground">{labels.shipping}</dt>
          <dd className={cost.shipping ? undefined : "text-xs text-muted-foreground"}>
            {cost.shipping ? <Price value={cost.shipping} locale={locale} /> : labels.pending}
          </dd>
        </div>

        <div className={row}>
          <dt className="text-muted-foreground">{labels.tax}</dt>
          <dd className={cost.tax ? undefined : "text-xs text-muted-foreground"}>
            {cost.tax ? <Price value={cost.tax} locale={locale} /> : labels.pending}
          </dd>
        </div>

        <div className={cn(row, "border-t border-border pt-2 text-base font-semibold")}>
          <dt>{labels.total}</dt>
          <dd>
            <Price value={cost.total} locale={locale} />
          </dd>
        </div>
      </dl>
    </div>
  );
}
