/**
 * price — locale-correct, accessible money rendering.
 * Contract in ./context.json. Server-component friendly (no state, no
 * handlers); "use client" not required.
 */

import type * as React from "react";
import type { Money, Price as PriceValue, PriceRange } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  current: "Current price:",
  original: "Original price:",
  from: "From",
};

/**
 * Money (integer minor units) → localized string. Fraction digits come from
 * the currency itself (JPY → 0, USD → 2). Invalid currency codes fall back
 * to "CODE amount" instead of throwing mid-render.
 */
export function formatMoney(money: Money, locale = "en-US"): string {
  try {
    const formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: money.currencyCode,
    });
    const digits = formatter.resolvedOptions().maximumFractionDigits ?? 2;
    return formatter.format(money.amount / 10 ** digits);
  } catch {
    return `${money.currencyCode} ${(money.amount / 100).toFixed(2)}`;
  }
}

export interface PriceProps extends React.ComponentPropsWithoutRef<"span"> {
  /** A bare amount, a Price (sale-aware), or a PriceRange. */
  value: Money | PriceValue | PriceRange;
  /** BCP-47 locale. Defaults to en-US so server and browser render the same text. */
  locale?: string;
  /** Ranges: "full" = "X – Y", "short" = "From X". */
  rangeStyle?: "full" | "short";
  /** Skeleton state — never renders a fake amount. */
  loading?: boolean;
  /** Microcopy overrides (i18n). */
  labels?: Partial<typeof DEFAULT_LABELS>;
}

const isMoney = (v: PriceProps["value"]): v is Money =>
  "amount" in v && "currencyCode" in v;
const isRange = (v: PriceProps["value"]): v is PriceRange =>
  "min" in v && "max" in v;

export function Price({
  value,
  locale = "en-US",
  rangeStyle = "full",
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: PriceProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <span
        aria-hidden="true"
        className={cn("inline-block h-4 w-16 animate-pulse rounded bg-muted", className)}
        {...rest}
      />
    );
  }

  if (isMoney(value)) {
    return (
      <span className={className} {...rest}>
        {formatMoney(value, locale)}
      </span>
    );
  }

  if (isRange(value)) {
    const min = formatMoney(value.min, locale);
    if (value.min.amount === value.max.amount) {
      return (
        <span className={className} {...rest}>
          {min}
        </span>
      );
    }
    return (
      <span className={className} {...rest}>
        {rangeStyle === "short"
          ? `${labels.from} ${min}`
          : `${min} – ${formatMoney(value.max, locale)}`}
      </span>
    );
  }

  const { current, compareAt, unitPrice } = value;
  // Sale only when compareAt is genuinely higher in the same currency —
  // anything else is a data error and renders as a normal price.
  const onSale =
    compareAt !== undefined &&
    compareAt.currencyCode === current.currencyCode &&
    compareAt.amount > current.amount;

  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2", className)} {...rest}>
      <span className={onSale ? "font-medium text-price-sale" : undefined}>
        {onSale ? <span className="sr-only">{labels.current} </span> : null}
        {formatMoney(current, locale)}
      </span>
      {onSale ? (
        <s className="text-muted-foreground">
          <span className="sr-only">{labels.original} </span>
          {formatMoney(compareAt, locale)}
        </s>
      ) : null}
      {unitPrice ? (
        <span className="text-xs text-muted-foreground">
          {formatMoney(unitPrice.amount, locale)} / {unitPrice.unit}
        </span>
      ) : null}
    </span>
  );
}
