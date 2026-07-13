"use client";

/**
 * payment-method-selector — method choice, UI only. Contract in
 * ./context.json. Structural PCI boundary: no payment inputs exist here.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  legend: "Payment method",
};

export interface PaymentMethodOption {
  id: string;
  label: string;
  description?: string;
  /** Decorative brand mark (aria-hidden wrapper applied). */
  icon?: React.ReactNode;
  /** PSP-owned content revealed when selected (Stripe Elements, COD note…). */
  detail?: React.ReactNode;
  disabled?: boolean;
}

export interface PaymentMethodSelectorProps {
  methods: PaymentMethodOption[];
  selectedId?: string | null;
  onSelect?: (methodId: string) => void;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function PaymentMethodSelector({
  methods,
  selectedId = null,
  onSelect,
  loading = false,
  labels: labelOverrides,
  className,
}: PaymentMethodSelectorProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const name = React.useId();

  if (loading) {
    return (
      <div aria-busy="true" role="group" aria-label={labels.legend} className={cn("space-y-2", className)}>
        {[0, 1, 2].map((i) => (
          <div key={i} aria-hidden="true" className="h-12 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
    );
  }

  if (methods.length === 0) return null;

  return (
    <fieldset className={cn("space-y-2", className)}>
      <legend className="mb-2 text-sm font-medium">{labels.legend}</legend>
      {methods.map((method) => {
        const selected = selectedId === method.id;
        return (
          <div key={method.id}>
            <label
              className={cn(
                "flex items-center gap-3 rounded-md border p-3 transition-colors",
                method.disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
                "has-[:checked]:border-primary has-[:checked]:bg-muted/50",
                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                selected ? "border-primary" : "border-input"
              )}
            >
              <input
                type="radio"
                name={name}
                value={method.id}
                checked={selected}
                disabled={method.disabled}
                onChange={() => onSelect?.(method.id)}
                className="accent-primary"
              />
              {method.icon ? (
                <span aria-hidden="true" className="shrink-0">
                  {method.icon}
                </span>
              ) : null}
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-medium">{method.label}</span>
                {method.description ? (
                  <span className="text-xs text-muted-foreground">{method.description}</span>
                ) : null}
              </span>
            </label>
            {selected && method.detail ? (
              <div className="mt-1 rounded-md border border-border bg-muted/30 p-3">
                {method.detail}
              </div>
            ) : null}
          </div>
        );
      })}
    </fieldset>
  );
}
