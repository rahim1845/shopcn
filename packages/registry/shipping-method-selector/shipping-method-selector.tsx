"use client";

/**
 * shipping-method-selector — native-radio shipping options.
 * Contract in ./context.json.
 */

import * as React from "react";
import type { ShippingMethod } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/registry/price/price";

const DEFAULT_LABELS = {
  legend: "Shipping method",
  free: "Free",
  awaitingAddress: "Enter your address to see shipping options.",
};

export interface ShippingMethodSelectorProps {
  methods: ShippingMethod[];
  selectedId?: string | null;
  onSelect?: (methodId: string) => void;
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function ShippingMethodSelector({
  methods,
  selectedId = null,
  onSelect,
  loading = false,
  locale,
  labels: labelOverrides,
  className,
}: ShippingMethodSelectorProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const name = React.useId();

  if (loading) {
    return (
      <div aria-busy="true" role="group" aria-label={labels.legend} className={cn("space-y-2", className)}>
        {[0, 1].map((i) => (
          <div key={i} aria-hidden="true" className="h-14 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
    );
  }

  if (methods.length === 0) {
    return <p className={cn("text-sm text-muted-foreground", className)}>{labels.awaitingAddress}</p>;
  }

  return (
    <fieldset className={cn("space-y-2", className)}>
      <legend className="mb-2 text-sm font-medium">{labels.legend}</legend>
      {methods.map((method) => (
        <label
          key={method.id}
          className={cn(
            "flex cursor-pointer items-center gap-3 rounded-md border p-3 transition-colors",
            "has-[:checked]:border-primary has-[:checked]:bg-muted/50",
            "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
            selectedId === method.id ? "border-primary" : "border-input"
          )}
        >
          <input
            type="radio"
            name={name}
            value={method.id}
            checked={selectedId === method.id}
            onChange={() => onSelect?.(method.id)}
            className="accent-primary"
          />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm font-medium">{method.label}</span>
            {method.estimatedDelivery ? (
              <span className="text-xs text-muted-foreground">{method.estimatedDelivery}</span>
            ) : null}
            {method.description ? (
              <span className="text-xs text-muted-foreground">{method.description}</span>
            ) : null}
          </span>
          <span className="text-sm font-medium">
            {method.price.amount === 0 ? labels.free : formatMoney(method.price, locale)}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
