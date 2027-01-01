"use client";

/**
 * quantity-stepper — APG spinbutton quantity control.
 * Contract in ./context.json.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  label: "Quantity",
  decrease: "Decrease quantity",
  increase: "Increase quantity",
};

export interface QuantityStepperProps {
  value: number;
  onChange?: (quantity: number) => void;
  min?: number;
  /** Stock ceiling (e.g. variant.quantityAvailable). */
  max?: number;
  disabled?: boolean;
  labelHidden?: boolean;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max,
  disabled = false,
  labelHidden = false,
  loading = false,
  labels: labelOverrides,
  className,
}: QuantityStepperProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();
  // Draft exists only while typing; committed value always comes from props.
  const [draft, setDraft] = React.useState<string | null>(null);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("h-9 w-28 animate-pulse rounded-md bg-muted", className)} />
    );
  }

  const clamp = (n: number) => Math.min(max ?? Number.MAX_SAFE_INTEGER, Math.max(min, n));
  const commit = (raw: string) => {
    setDraft(null);
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) return; // revert to the prop value
    const next = clamp(parsed);
    if (next !== value) onChange?.(next);
  };
  const step = (delta: number) => {
    const next = clamp(value + delta);
    if (next !== value) onChange?.(next);
  };

  const atMin = value <= min;
  const atMax = max !== undefined && value >= max;

  const buttonCls =
    "inline-flex size-9 items-center justify-center rounded-md border border-input text-sm transition-[background-color,scale] hover:bg-muted motion-safe:active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50";

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className={cn("text-sm font-medium", labelHidden && "sr-only")}>
        {labels.label}
      </label>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label={labels.decrease}
          disabled={disabled}
          aria-disabled={!disabled && atMin ? true : undefined}
          onClick={() => {
            if (!atMin) step(-1);
          }}
          className={buttonCls}
        >
          −
        </button>
        <input
          id={id}
          role="spinbutton"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          value={draft ?? String(value)}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={(event) => commit(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commit(event.currentTarget.value);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setDraft(null);
              step(1);
            } else if (event.key === "ArrowDown") {
              event.preventDefault();
              setDraft(null);
              step(-1);
            } else if (event.key === "Home") {
              event.preventDefault();
              setDraft(null);
              if (value !== min) onChange?.(min);
            } else if (event.key === "End" && max !== undefined) {
              event.preventDefault();
              setDraft(null);
              if (value !== max) onChange?.(max);
            }
          }}
          className="h-9 w-14 rounded-md border border-input bg-background text-center text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        />
        <button
          type="button"
          aria-label={labels.increase}
          disabled={disabled}
          aria-disabled={!disabled && atMax ? true : undefined}
          onClick={() => {
            if (!atMax) step(1);
          }}
          className={buttonCls}
        >
          +
        </button>
      </div>
    </div>
  );
}
