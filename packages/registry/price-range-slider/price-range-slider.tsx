"use client";

/**
 * price-range-slider — filter by price with two handles, a chart of where the
 * products are, and two boxes for typing exact amounts. Contract in
 * ./context.json. All amounts are integer minor units, like Money.
 */

import * as React from "react";
import type { CurrencyCode } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/registry/price/price";

const DEFAULT_LABELS = {
  group: "Price range",
  min: "Lowest price",
  max: "Highest price",
  from: "From",
  to: "To",
  reset: "Any price",
  results: (count: number) => `${count} product${count === 1 ? "" : "s"}`,
};

export type PriceBounds = [low: number, high: number];

export interface PriceRangeSliderProps {
  /** Cheapest and priciest product in the list, in minor units. */
  min: number;
  max: number;
  value: PriceBounds;
  /** Fires when a handle is released or a box is committed, not per pixel. */
  onChange?: (value: PriceBounds) => void;
  currencyCode?: CurrencyCode;
  /** Handle step in minor units. */
  step?: number;
  /** Products per equal slice of min–max. Leave out when you don't have it. */
  histogram?: number[];
  /** Matching products for the current value. */
  resultCount?: number;
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

/** An unknown currency code must not take the whole filter panel down. */
function currencyFormat(currency: string, locale: string): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency });
  } catch {
    return new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}

export function PriceRangeSlider({
  min,
  max,
  value,
  onChange,
  currencyCode = "USD",
  step = 100,
  histogram,
  resultCount,
  loading = false,
  locale = "en-US",
  labels: labelOverrides,
  className,
}: PriceRangeSliderProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();
  // Live position while dragging; the committed value always comes from props.
  const [draft, setDraft] = React.useState<PriceBounds | null>(null);
  const [typing, setTyping] = React.useState<{ end: 0 | 1; text: string } | null>(null);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("space-y-3", className)}>
        <div className="h-16 animate-pulse rounded-md bg-muted" />
        <div className="flex gap-3">
          <div className="h-10 flex-1 animate-pulse rounded-md bg-muted" />
          <div className="h-10 flex-1 animate-pulse rounded-md bg-muted" />
        </div>
      </div>
    );
  }

  const [low, high] = draft ?? value;
  const span = Math.max(1, max - min);
  const percent = (amount: number) => ((amount - min) / span) * 100;
  const money = (amount: number) => formatMoney({ amount, currencyCode }, locale);
  const format = currencyFormat(currencyCode, locale);
  const unit = 10 ** (format.resolvedOptions().maximumFractionDigits ?? 2);
  // "1.234,50" in German is "1,234.50" in English: ask the locale.
  // Currencies without cents, such as yen, have no decimal mark at all.
  const decimal = format.formatToParts(1.5).find((part) => part.type === "decimal")?.value;

  // Handles stop at each other instead of crossing.
  const move = (end: 0 | 1, amount: number): PriceBounds =>
    end === 0 ? [Math.min(Math.max(amount, min), high), high] : [low, Math.max(Math.min(amount, max), low)];
  const commit = (next: PriceBounds) => {
    setDraft(null);
    if (next[0] !== value[0] || next[1] !== value[1]) onChange?.(next);
  };
  const commitText = (end: 0 | 1, text: string) => {
    setTyping(null);
    const typed = decimal ? text.split(decimal) : [text.trim().replace(/[.,]\d{1,2}$/, "")];
    const [whole = "", cents = ""] = typed.map((part) => part.replace(/\D/g, ""));
    if (whole + cents === "") return;
    const amount = Math.round(Number(`${whole || 0}.${cents || 0}`) * unit);
    commit(move(end, amount));
  };

  const tallest = Math.max(1, ...(histogram ?? []));
  const narrowed = value[0] !== min || value[1] !== max;
  const thumb =
    "pointer-events-none absolute inset-x-0 top-1/2 m-0 h-6 w-full -translate-y-1/2 appearance-none bg-transparent focus-visible:outline-none " +
    "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow-sm " +
    "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-background " +
    "focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-ring focus-visible:[&::-webkit-slider-thumb]:ring-offset-2 focus-visible:[&::-moz-range-thumb]:ring-2 focus-visible:[&::-moz-range-thumb]:ring-ring";

  const ends = [
    { end: 0 as const, amount: low, name: labels.min, box: labels.from },
    { end: 1 as const, amount: high, name: labels.max, box: labels.to },
  ];

  return (
    <div role="group" aria-label={labels.group} className={cn("space-y-3", className)}>
      <div className="px-3">
        {histogram && histogram.length > 0 ? (
          <div aria-hidden="true" className="flex h-14 items-end gap-0.5">
            {histogram.map((count, index) => {
              const from = min + (span * index) / histogram.length;
              const to = min + (span * (index + 1)) / histogram.length;
              const inside = to > low && from < high;
              return (
                <span
                  key={index}
                  className={cn(
                    "flex-1 rounded-t-sm transition-colors motion-reduce:transition-none",
                    inside ? "bg-primary/70" : "bg-muted-foreground/20"
                  )}
                  style={{ height: count === 0 ? 2 : `${Math.max(8, (count / tallest) * 100)}%` }}
                />
              );
            })}
          </div>
        ) : null}
        <div className="relative -mx-3 h-6">
          <span aria-hidden="true" className="absolute inset-x-3 top-1/2 h-1 -translate-y-1/2 rounded-full bg-muted" />
          <span aria-hidden="true" className="absolute inset-x-3 top-1/2 h-1 -translate-y-1/2">
            <span
              className="absolute inset-y-0 rounded-full bg-primary"
              style={{ insetInlineStart: `${percent(low)}%`, insetInlineEnd: `${100 - percent(high)}%` }}
            />
          </span>
          {ends.map(({ end, amount, name }) => (
            <input
              key={end}
              type="range"
              min={min}
              max={max}
              step={step}
              value={amount}
              aria-label={name}
              aria-valuetext={money(amount)}
              onChange={(event) => setDraft(move(end, Number(event.target.value)))}
              onPointerUp={() => commit([low, high])}
              onKeyUp={() => commit([low, high])}
              onBlur={() => commit([low, high])}
              // When both handles sit at the far end, the lower one must stay
              // on top or neither could be moved back.
              className={cn(thumb, end === 0 && percent(low) > 50 && "z-10")}
            />
          ))}
        </div>
      </div>

      <div className="flex items-end gap-3">
        {ends.map(({ end, amount, box }) => (
          <div key={end} className="min-w-0 flex-1 space-y-1">
            <label htmlFor={`${id}-${end}`} className="text-xs text-muted-foreground">
              {box}
            </label>
            <input
              id={`${id}-${end}`}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={typing?.end === end ? typing.text : money(amount)}
              onFocus={(event) => event.target.select()}
              onChange={(event) => setTyping({ end, text: event.target.value })}
              onBlur={(event) => typing?.end === end && commitText(end, event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitText(end, event.currentTarget.value);
                } else if (event.key === "Escape") setTyping(null);
              }}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        ))}
      </div>

      <div className="flex min-h-7 items-center justify-between gap-3 text-sm">
        <p role="status" className="text-muted-foreground">
          {resultCount !== undefined ? labels.results(resultCount) : ""}
        </p>
        {narrowed ? (
          <button
            type="button"
            onClick={() => commit([min, max])}
            className="rounded-md px-2 py-1 font-medium underline underline-offset-4 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {labels.reset}
          </button>
        ) : null}
      </div>
    </div>
  );
}
