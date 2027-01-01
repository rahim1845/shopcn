"use client";

/**
 * shipping-progress-bar — threshold incentive. Contract in ./context.json.
 */

import * as React from "react";
import type { Money } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/registry/price/price";

const DEFAULT_LABELS = {
  remaining: (amount: string) => `You're ${amount} away from free shipping`,
  reached: "You've unlocked free shipping",
};

export interface ShippingProgressBarProps {
  subtotal: Money;
  threshold: Money;
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function ShippingProgressBar({
  subtotal,
  threshold,
  loading = false,
  locale,
  labels: labelOverrides,
  className,
}: ShippingProgressBarProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();
  const reached = subtotal.amount >= threshold.amount;

  // Announce the unlock exactly once per crossing; silent on the way down.
  const wasReached = React.useRef(reached);
  const [announcement, setAnnouncement] = React.useState("");
  React.useEffect(() => {
    if (reached && !wasReached.current) setAnnouncement(labels.reached);
    wasReached.current = reached;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reached]);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("space-y-1.5", className)}>
        <div className="h-3.5 w-48 animate-pulse rounded bg-muted" />
        <div className="h-2 animate-pulse rounded-full bg-muted" />
      </div>
    );
  }

  // Same-currency guard: a mismatched pair is a data error — render nothing.
  if (subtotal.currencyCode !== threshold.currencyCode || threshold.amount <= 0) return null;

  const percent = Math.min(100, Math.round((subtotal.amount / threshold.amount) * 100));
  const remaining: Money = {
    amount: Math.max(0, threshold.amount - subtotal.amount),
    currencyCode: threshold.currencyCode,
  };
  const message = reached ? labels.reached : labels.remaining(formatMoney(remaining, locale));

  return (
    <div className={cn("space-y-1.5", className)}>
      <p id={id} className={cn("text-sm", reached ? "font-medium text-success" : "text-muted-foreground")}>
        {message}
      </p>
      <div
        role="progressbar"
        aria-labelledby={id}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn("h-full rounded-full transition-[width,background-color] duration-700 ease-out motion-reduce:transition-none", reached ? "bg-success" : "bg-primary")}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
