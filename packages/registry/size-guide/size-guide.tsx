"use client";

/**
 * size-guide — body measurements in a dialog, opened from beside the size
 * picker. Contract in ./context.json.
 */

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  trigger: "Size guide",
  title: "Size guide",
  size: "Size",
  unit: "Unit",
  cm: "cm",
  inches: "in",
  yourSize: "Selected",
  howTo: "How to measure",
  choose: (size: string) => `Choose size ${size}`,
  close: "Close size guide",
  loading: "Loading sizes",
  empty: "We don't have measurements for this product yet.",
};

const CM_PER_INCH = 2.54;

export interface SizeRow {
  /** Must match the option value in the size picker: "M", "42", "10.5". */
  size: string;
  /** Centimeters, same order as `measurements`. A pair is a range. */
  values: (number | [from: number, to: number])[];
}

export interface SizeGuideProps {
  /** Column names, e.g. ["Chest", "Waist"]. */
  measurements: string[];
  rows: SizeRow[];
  selectedSize?: string;
  /** Makes each size a button that picks it and closes the dialog. */
  onSelectSize?: (size: string) => void;
  /** Short measuring tips, one per line. */
  howToMeasure?: string[];
  defaultUnit?: "cm" | "in";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
  /** Styles the trigger. */
  className?: string;
  /** Styles the dialog, which renders at the end of <body>: use it to carry a theme class. */
  contentClassName?: string;
}

export function SizeGuide({
  measurements,
  rows,
  selectedSize,
  onSelectSize,
  howToMeasure,
  defaultUnit = "cm",
  open,
  onOpenChange,
  loading = false,
  locale = "en-US",
  labels: labelOverrides,
  className,
  contentClassName,
}: SizeGuideProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const [unit, setUnit] = React.useState(defaultUnit);
  const [innerOpen, setInnerOpen] = React.useState(false);
  const isOpen = open ?? innerOpen;
  const setOpen = (next: boolean) => {
    setInnerOpen(next);
    onOpenChange?.(next);
  };

  // Half inches are as fine as a tape measure at home gets.
  const convert = (cm: number) => (unit === "cm" ? cm : Math.round((cm / CM_PER_INCH) * 2) / 2);
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const show = (value: SizeRow["values"][number]) =>
    Array.isArray(value)
      ? `${number.format(convert(value[0]))}–${number.format(convert(value[1]))}`
      : number.format(convert(value));

  const cell = "px-3 py-2.5 text-start tabular-nums whitespace-nowrap";

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger
        className={cn(
          "inline-flex min-h-6 items-center gap-1.5 rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.500 7h15v6h-15zM6 7v2.500M9 7v3.500M12 7v2.500M15 7v3.500" />
        </svg>
        {labels.trigger}
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-xl bg-background text-foreground shadow-lg outline-none sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(36rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl",
            contentClassName
          )}
        >
          <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
            <DialogPrimitive.Title className="text-base font-semibold">{labels.title}</DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label={labels.close}
              className="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span aria-hidden="true">✕</span>
            </DialogPrimitive.Close>
          </header>

          <div className="space-y-5 overflow-y-auto px-5 py-5">
            {loading ? (
              <div role="status" aria-label={labels.loading} className="space-y-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} aria-hidden="true" className="h-10 animate-pulse rounded-md bg-muted" />
                ))}
              </div>
            ) : rows.length === 0 ? (
              <p className="text-sm text-muted-foreground">{labels.empty}</p>
            ) : (
              <>
                <div role="group" aria-label={labels.unit} className="inline-flex rounded-md bg-muted p-0.5">
                  {(["cm", "in"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      aria-pressed={unit === u}
                      onClick={() => setUnit(u)}
                      className="min-w-12 rounded-[calc(var(--radius)-4px)] px-3 py-1.5 text-sm font-medium text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm"
                    >
                      {u === "cm" ? labels.cm : labels.inches}
                    </button>
                  ))}
                </div>

                {/* Focusable so wide tables can be scrolled by keyboard. */}
                <div
                  role="region"
                  aria-label={labels.title}
                  tabIndex={0}
                  className="overflow-x-auto rounded-md border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted">
                        <th scope="col" className={cn(cell, "font-medium")}>{labels.size}</th>
                        {measurements.map((m) => (
                          <th key={m} scope="col" className={cn(cell, "font-medium")}>
                            {m}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => {
                        const selected = row.size === selectedSize;
                        return (
                          <tr key={row.size} className={cn("border-b border-border last:border-0", selected && "bg-primary/10")}>
                            <th scope="row" className={cn(cell, "font-semibold")}>
                              {onSelectSize ? (
                                <button
                                  type="button"
                                  aria-label={labels.choose(row.size)}
                                  onClick={() => {
                                    onSelectSize(row.size);
                                    setOpen(false);
                                  }}
                                  className="min-h-6 min-w-6 rounded-sm text-start underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  {row.size}
                                </button>
                              ) : (
                                row.size
                              )}
                              {selected ? <> <span className="ms-1 text-xs font-medium">{labels.yourSize}</span></> : null}
                            </th>
                            {row.values.map((value, i) => (
                              <td key={i} className={cell}>
                                {show(value)}
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {howToMeasure && howToMeasure.length > 0 ? (
                  <div>
                    <h3 className="text-sm font-semibold">{labels.howTo}</h3>
                    <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-muted-foreground">
                      {howToMeasure.map((tip) => (
                        <li key={tip}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
