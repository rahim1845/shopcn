"use client";

/**
 * variant-selector — pick a purchasable combination of product options.
 *
 * Contract, states and a11y rationale live in ./context.json (the single
 * source of truth this file implements). Highlights:
 * - one APG radiogroup per option axis, roving tabindex, arrow-key selection
 * - unavailable values are shown disabled with a reason, NEVER hidden
 * - the shopper's selection is never auto-corrected; impossible selections
 *   emit `onVariantChange(null, …)` for paired components to react to
 */

import * as React from "react";
import { cva } from "class-variance-authority";
import type { Product, SelectedOption, Variant } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

type Selections = Record<string, string | undefined>;
type ValueState = "available" | "combinationUnavailable" | "outOfStock";

const DEFAULT_LABELS = {
  outOfStock: "Out of stock",
  combinationUnavailable: "Unavailable with current selection",
  noCombination: "This combination isn't available. Adjust your selection.",
  loading: "Loading options",
};

export interface VariantSelectorProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "onChange"> {
  product: Product;
  /** Variant whose options preselect the axes on first render. */
  defaultVariantId?: string;
  /**
   * Fires whenever every axis has a value: with the resolved purchasable
   * variant, or with null when the selection resolves to nothing.
   */
  onVariantChange?: (
    variant: Variant | null,
    selectedOptions: SelectedOption[]
  ) => void;
  /** Optional value → CSS color map to render swatch dots (e.g. Color axis). */
  swatchColors?: Record<string, string>;
  /** Skeleton state while product data streams in. */
  loading?: boolean;
  /** Microcopy overrides (i18n). */
  labels?: Partial<typeof DEFAULT_LABELS>;
}

/** Do the variant's options match every axis in `selections` except `exceptAxis`? */
function matchesOtherSelections(
  variant: Variant,
  selections: Selections,
  exceptAxis: string
): boolean {
  return Object.entries(selections).every(([axis, value]) => {
    if (axis === exceptAxis || !value) return true;
    return variant.selectedOptions.some((o) => o.name === axis && o.value === value);
  });
}

/** Availability of one value on one axis, given the other axes' selections. */
export function getValueState(
  product: Product,
  selections: Selections,
  axisName: string,
  value: string
): ValueState {
  const withValue = product.variants.filter((v) =>
    v.selectedOptions.some((o) => o.name === axisName && o.value === value)
  );
  if (withValue.length === 0 || withValue.every((v) => !v.availableForSale)) {
    return "outOfStock";
  }
  const compatible = withValue.filter((v) =>
    matchesOtherSelections(v, selections, axisName)
  );
  return compatible.some((v) => v.availableForSale)
    ? "available"
    : "combinationUnavailable";
}

/** Resolves complete selections to a purchasable variant, else null. */
export function resolveVariant(
  product: Product,
  selections: Selections
): Variant | null {
  if (product.options.some((o) => !selections[o.name])) return null;
  const match = product.variants.find((v) =>
    product.options.every((o) =>
      v.selectedOptions.some(
        (s) => s.name === o.name && s.value === selections[o.name]
      )
    )
  );
  return match && match.availableForSale ? match : null;
}

function selectionsFromVariant(product: Product, variantId: string): Selections {
  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant) return {};
  const selections: Selections = {};
  for (const option of variant.selectedOptions) {
    selections[option.name] = option.value;
  }
  return selections;
}

function toSelectedOptions(product: Product, selections: Selections): SelectedOption[] {
  return product.options
    .filter((o) => selections[o.name])
    .map((o) => ({ name: o.name, value: selections[o.name]! }));
}

const chip = cva(
  "inline-flex h-9 min-w-9 select-none items-center justify-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-[color,background-color,border-color,scale] motion-safe:active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  {
    variants: {
      state: {
        available: "cursor-pointer border-input bg-background hover:bg-muted",
        selected: "cursor-pointer border-primary bg-primary text-primary-foreground",
        unavailable:
          "cursor-not-allowed border-input bg-muted text-muted-foreground opacity-60",
      },
    },
  }
);

export function VariantSelector({
  product,
  defaultVariantId,
  onVariantChange,
  swatchColors,
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: VariantSelectorProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const baseId = React.useId();
  const [selections, setSelections] = React.useState<Selections>(() =>
    defaultVariantId ? selectionsFromVariant(product, defaultVariantId) : {}
  );
  const chipRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const complete =
    product.options.length > 0 && product.options.every((o) => selections[o.name]);
  const resolved = complete ? resolveVariant(product, selections) : null;

  const emittedInitial = React.useRef(false);
  React.useEffect(() => {
    // Announce the preselected default once so paired components initialize.
    if (!emittedInitial.current && complete) {
      emittedInitial.current = true;
      onVariantChange?.(resolved, toSelectedOptions(product, selections));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (product.options.length === 0) return null;

  const select = (axisName: string, value: string) => {
    const next = { ...selections, [axisName]: value };
    setSelections(next);
    if (product.options.every((o) => next[o.name])) {
      onVariantChange?.(resolveVariant(product, next), toSelectedOptions(product, next));
    }
  };

  const onChipKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    axisName: string,
    values: string[],
    index: number
  ) => {
    const { key } = event;
    const isRtl =
      event.currentTarget.closest('[dir="rtl"]') !== null ||
      getComputedStyle(event.currentTarget).direction === "rtl";
    if (key === " " || key === "Enter") {
      event.preventDefault();
      const value = values[index]!;
      if (getValueState(product, selections, axisName, value) === "available") {
        select(axisName, value);
      }
      return;
    }
    const forward = key === "ArrowDown" || key === (isRtl ? "ArrowLeft" : "ArrowRight");
    const backward = key === "ArrowUp" || key === (isRtl ? "ArrowRight" : "ArrowLeft");
    if (!forward && !backward) return;
    const delta = forward ? 1 : -1;
    event.preventDefault();
    const nextIndex = (index + delta + values.length) % values.length;
    const nextValue = values[nextIndex]!;
    chipRefs.current.get(`${axisName}:${nextValue}`)?.focus();
    // APG: arrows select as they move — but never onto an impossible state.
    if (getValueState(product, selections, axisName, nextValue) === "available") {
      select(axisName, nextValue);
    }
  };

  if (loading) {
    return (
      <div
        role="group"
        className={cn("flex flex-col gap-4", className)}
        aria-busy="true"
        aria-label={labels.loading}
        {...rest}
      >
        {product.options.map((option) => (
          <div key={option.name} className="flex flex-col gap-2">
            <div className="h-4 w-16 animate-pulse rounded bg-muted" aria-hidden="true" />
            <div className="flex flex-wrap gap-2" aria-hidden="true">
              {option.values.map((value) => (
                <div key={value} className="h-9 w-14 animate-pulse rounded-md bg-muted" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-4", className)} {...rest}>
      {/* Shared, sr-only unavailability reasons referenced by chips. */}
      <span id={`${baseId}-oos`} className="sr-only">
        {labels.outOfStock}
      </span>
      <span id={`${baseId}-combo`} className="sr-only">
        {labels.combinationUnavailable}
      </span>

      {product.options.map((option, axisIndex) => {
        const labelId = `${baseId}-axis-${axisIndex}`;
        const selectedValue = selections[option.name];
        // With everything sold out the first value still takes focus, so the
        // reason can be reached by keyboard.
        const firstStop =
          option.values.find((v) => getValueState(product, selections, option.name, v) === "available") ??
          option.values[0];
        return (
          <div key={option.name} className="flex flex-col gap-2">
            {/* Only the axis name labels the group — the echoed value would
                pollute the accessible name; the checked radio announces it. */}
            <div className="text-sm font-medium">
              <span id={labelId}>{option.name}</span>
              {selectedValue ? (
                <span className="ms-2 font-normal text-muted-foreground">
                  {selectedValue}
                </span>
              ) : null}
            </div>
            <div
              role="radiogroup"
              aria-labelledby={labelId}
              // Choosing a value on each axis is required to reach a
              // purchasable variant; convey that to assistive tech.
              aria-required={true}
              className="flex flex-wrap gap-2"
            >
              {option.values.map((value, index) => {
                const state = getValueState(product, selections, option.name, value);
                const isSelected = selectedValue === value;
                const unavailable = state !== "available";
                const tabbable = isSelected || (!selectedValue && value === firstStop);
                return (
                  <button
                    key={value}
                    ref={(node) => {
                      const key = `${option.name}:${value}`;
                      if (node) chipRefs.current.set(key, node);
                      else chipRefs.current.delete(key);
                    }}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-disabled={unavailable || undefined}
                    aria-describedby={
                      state === "outOfStock"
                        ? `${baseId}-oos`
                        : state === "combinationUnavailable"
                          ? `${baseId}-combo`
                          : undefined
                    }
                    tabIndex={tabbable ? 0 : -1}
                    className={cn(
                      chip({
                        state: isSelected
                          ? "selected"
                          : unavailable
                            ? "unavailable"
                            : "available",
                      }),
                      state === "outOfStock" && "line-through"
                    )}
                    onClick={() => {
                      if (!unavailable) select(option.name, value);
                    }}
                    onKeyDown={(event) =>
                      onChipKeyDown(event, option.name, option.values, index)
                    }
                  >
                    {swatchColors?.[value] ? (
                      <span
                        aria-hidden="true"
                        className="size-3 shrink-0 rounded-full border border-border"
                        style={{ backgroundColor: swatchColors[value] }}
                      />
                    ) : null}
                    {value}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {complete && resolved === null ? (
        <p role="status" className="text-sm text-destructive">
          {labels.noCombination}
        </p>
      ) : null}
    </div>
  );
}
