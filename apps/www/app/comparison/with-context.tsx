"use client";

import * as React from "react";

/* ------------------------------------------------------------------ */
/* Data shapes                                                         */
/* ------------------------------------------------------------------ */

interface Money {
  amount: number; // integer minor units, e.g. 3500 = $35.00
  currencyCode: string;
}

interface SelectedOption {
  name: string;
  value: string;
}

interface Variant {
  id: string;
  title: string;
  price: { current: Money; compareAt?: Money };
  selectedOptions: SelectedOption[];
  availableForSale: boolean;
}

interface Product {
  id: string;
  title: string;
  description?: string;
  images: { src: string; alt: string }[];
  options: { name: string; values: string[] }[];
  variants: Variant[];
}

/* ------------------------------------------------------------------ */
/* Money formatting — always through Intl, never string concatenation  */
/* ------------------------------------------------------------------ */

const LOCALE = "en-US";

function formatMoney(money: Money): string {
  try {
    const formatter = new Intl.NumberFormat(LOCALE, {
      style: "currency",
      currency: money.currencyCode,
    });
    // Convert minor units using the currency's own fraction digits (JPY has none).
    const fractionDigits = formatter.resolvedOptions().maximumFractionDigits ?? 2;
    return formatter.format(money.amount / Math.pow(10, fractionDigits));
  } catch {
    // Unknown/invalid currency code: code-prefixed fallback rather than throwing in render.
    const major = (money.amount / 100).toFixed(2);
    return `${money.currencyCode} ${major}`;
  }
}

/* ------------------------------------------------------------------ */
/* Price                                                               */
/* ------------------------------------------------------------------ */

function PriceDisplay({ current, compareAt }: { current: Money; compareAt?: Money }) {
  // Sale renders ONLY when compareAt > current in the same currency;
  // equal or lower compareAt is a data error and is silently ignored.
  const isSale =
    compareAt !== undefined &&
    compareAt.currencyCode === current.currencyCode &&
    compareAt.amount > current.amount;

  if (!isSale) {
    return (
      <span className="text-2xl font-semibold text-foreground">{formatMoney(current)}</span>
    );
  }

  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-2xl font-semibold text-price-sale">
        <span className="sr-only">Current price: </span>
        {formatMoney(current)}
      </span>
      <s className="text-lg text-muted-foreground">
        <span className="sr-only">Original price: </span>
        {formatMoney(compareAt)}
      </s>
    </span>
  );
}

function PriceRangeDisplay({ min, max }: { min: Money; max: Money }) {
  // Ranges collapse to a single formatted price when min equals max.
  if (min.amount === max.amount && min.currencyCode === max.currencyCode) {
    return <PriceDisplay current={min} />;
  }
  return (
    <span className="text-2xl font-semibold text-foreground">
      {formatMoney(min)} &ndash; {formatMoney(max)}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Variant selector                                                    */
/* ------------------------------------------------------------------ */

const SWATCH_COLORS: Record<string, string> = {
  black: "#111111",
  white: "#ffffff",
  red: "#dc2626",
  blue: "#2563eb",
  green: "#16a34a",
  navy: "#1e3a8a",
  gray: "#6b7280",
  grey: "#6b7280",
  beige: "#d6c7a1",
  brown: "#92400e",
  pink: "#ec4899",
  purple: "#7c3aed",
  orange: "#ea580c",
  yellow: "#eab308",
  olive: "#556b2f",
  cream: "#f5f0e1",
  charcoal: "#374151",
  tan: "#d2b48c",
  burgundy: "#7f1d1d",
  teal: "#0d9488",
};

type Selections = Record<string, string | undefined>;

type ChipAvailability =
  | { disabled: false; reason: null }
  | { disabled: true; reason: "Out of stock" | "Unavailable with current selection" };

function variantsWithValue(variants: Variant[], name: string, value: string): Variant[] {
  return variants.filter((v) =>
    v.selectedOptions.some((o) => o.name === name && o.value === value),
  );
}

function chipAvailability(
  product: Product,
  selections: Selections,
  axisName: string,
  value: string,
): ChipAvailability {
  const withValue = variantsWithValue(product.variants, axisName, value);

  // Values whose every variant is out of stock — disabled everywhere, never hidden.
  if (withValue.length === 0 || withValue.every((v) => !v.availableForSale)) {
    return { disabled: true, reason: "Out of stock" };
  }

  // Live-filter against the CURRENT selections on every OTHER axis.
  const otherSelected = product.options.filter(
    (o) => o.name !== axisName && selections[o.name] !== undefined,
  );
  if (otherSelected.length > 0) {
    const compatible = withValue.filter((v) =>
      otherSelected.every((o) =>
        v.selectedOptions.some((so) => so.name === o.name && so.value === selections[o.name]),
      ),
    );
    if (compatible.length === 0 || compatible.every((v) => !v.availableForSale)) {
      return { disabled: true, reason: "Unavailable with current selection" };
    }
  }

  return { disabled: false, reason: null };
}

function resolveVariant(product: Product, selections: Selections): Variant | null {
  const complete = product.options.every((o) => selections[o.name] !== undefined);
  if (!complete) return null;
  return (
    product.variants.find((v) =>
      product.options.every((o) =>
        v.selectedOptions.some((so) => so.name === o.name && so.value === selections[o.name]),
      ),
    ) ?? null
  );
}

function VariantAxis({
  product,
  option,
  selections,
  onSelect,
  idPrefix,
}: {
  product: Product;
  option: { name: string; values: string[] };
  selections: Selections;
  onSelect: (axisName: string, value: string) => void;
  idPrefix: string;
}) {
  const chipRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const labelId = `${idPrefix}-label`;
  const selectedValue = selections[option.name];
  const isColorAxis = option.name.toLowerCase() === "color";

  const availability = option.values.map((value) =>
    chipAvailability(product, selections, option.name, value),
  );

  // Roving tabindex: the selected chip, else the first enabled chip, is the
  // single tab stop for the group.
  let tabStopIndex = option.values.findIndex((v) => v === selectedValue);
  if (tabStopIndex === -1) {
    tabStopIndex = availability.findIndex((a) => !a.disabled);
  }
  if (tabStopIndex === -1) tabStopIndex = 0;

  const moveFocus = (fromIndex: number, delta: 1 | -1) => {
    const count = option.values.length;
    if (count === 0) return;
    // Arrow navigation wraps at both ends. Unavailable chips remain in the
    // focus traversal (so their explanation is discoverable) but are excluded
    // from arrow SELECTION — selection can never land on an impossible state.
    const nextIndex = (fromIndex + delta + count) % count;
    const nextChip = chipRefs.current[nextIndex];
    if (nextChip) nextChip.focus();
    const nextAvailability = availability[nextIndex];
    const nextValue = option.values[nextIndex];
    if (nextAvailability && !nextAvailability.disabled && nextValue !== undefined) {
      onSelect(option.name, nextValue);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const rtl =
      typeof window !== "undefined" &&
      window.getComputedStyle(event.currentTarget).direction === "rtl";
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        moveFocus(index, rtl ? -1 : 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        moveFocus(index, rtl ? 1 : -1);
        break;
      case "ArrowDown":
        event.preventDefault();
        moveFocus(index, 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveFocus(index, -1);
        break;
      case " ":
      case "Enter": {
        event.preventDefault();
        const a = availability[index];
        const value = option.values[index];
        if (a && !a.disabled && value !== undefined) {
          onSelect(option.name, value);
        }
        break;
      }
      default:
        break;
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Axis label: option name plus the currently selected value as text —
          swatches alone never carry meaning. */}
      <span id={labelId} className="text-sm font-medium text-foreground">
        {option.name}
        {selectedValue !== undefined && (
          <span className="font-normal text-muted-foreground">: {selectedValue}</span>
        )}
      </span>

      <div role="radiogroup" aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {option.values.map((value, index) => {
          const a = availability[index] ?? { disabled: false as const, reason: null };
          const isSelected = value === selectedValue;
          const chipId = `${idPrefix}-chip-${index}`;
          const reasonId = `${chipId}-reason`;
          const swatch = isColorAxis ? SWATCH_COLORS[value.toLowerCase()] : undefined;
          const isOutOfStock = a.disabled && a.reason === "Out of stock";

          let chipClasses =
            "inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
          if (isSelected) {
            chipClasses +=
              " border-transparent bg-primary text-primary-foreground ring-2 ring-ring ring-offset-2 ring-offset-background";
          } else if (isOutOfStock) {
            // Out of stock: strike styling, visibly distinct from combination conflicts.
            chipClasses += " border-input bg-muted text-muted-foreground line-through opacity-60";
          } else if (a.disabled) {
            // Unavailable with current selection: dimmed + dashed, no strike.
            chipClasses += " border-dashed border-input bg-background text-muted-foreground opacity-60";
          } else {
            chipClasses += " border-input bg-background text-foreground hover:bg-muted";
          }

          return (
            <React.Fragment key={value}>
              <button
                type="button"
                role="radio"
                id={chipId}
                ref={(node) => {
                  chipRefs.current[index] = node;
                }}
                aria-checked={isSelected}
                aria-disabled={a.disabled || undefined}
                aria-describedby={a.disabled ? reasonId : undefined}
                tabIndex={index === tabStopIndex ? 0 : -1}
                title={a.disabled ? (a.reason ?? undefined) : undefined}
                className={chipClasses}
                onClick={() => {
                  // Activating an unavailable chip never selects it; focus
                  // still reaches it so the explanation is discoverable.
                  if (a.disabled) return;
                  onSelect(option.name, value);
                }}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                {swatch !== undefined && (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 rounded-full border border-border"
                    style={{ backgroundColor: swatch }}
                  />
                )}
                {/* Value text always accompanies any swatch. */}
                <span>{value}</span>
              </button>
              {a.disabled && (
                <span id={reasonId} className="sr-only">
                  {a.reason}
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

function VariantSelector({
  product,
  onVariantChange,
}: {
  product: Product;
  onVariantChange: (variant: Variant | null, selectedOptions: SelectedOption[]) => void;
}) {
  const uid = React.useId();
  const [selections, setSelections] = React.useState<Selections>({});

  const complete = product.options.every((o) => selections[o.name] !== undefined);
  const resolved = resolveVariant(product, selections);
  const showCombinationWarning = complete && resolved === null;

  const handleSelect = (axisName: string, value: string) => {
    // The shopper's existing selections on other axes are never changed
    // automatically — no auto-correction.
    const next: Selections = { ...selections, [axisName]: value };
    setSelections(next);

    const selectedOptions: SelectedOption[] = [];
    for (const option of product.options) {
      const selected = next[option.name];
      if (selected !== undefined) {
        selectedOptions.push({ name: option.name, value: selected });
      }
    }
    const isComplete = product.options.every((o) => next[o.name] !== undefined);
    const nextVariant = isComplete ? resolveVariant(product, next) : null;
    onVariantChange(nextVariant, selectedOptions);
  };

  return (
    <div className="flex flex-col gap-5">
      {product.options.map((option, index) => (
        <VariantAxis
          key={option.name}
          product={product}
          option={option}
          selections={selections}
          onSelect={handleSelect}
          idPrefix={`${uid}-axis-${index}`}
        />
      ))}
      {/* Combination warning: polite live region so resolution failures are announced. */}
      <div role="status">
        {showCombinationWarning && (
          <p className="text-sm text-destructive">
            This combination is unavailable. Please adjust your selection.
          </p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Add-to-cart button                                                  */
/* ------------------------------------------------------------------ */

type AddToCartPhase = "idle" | "busy" | "success" | "error";

function AddToCartButton({
  variant,
  onAdd,
}: {
  variant: Variant | null;
  onAdd: (variantId: string) => Promise<void>;
}) {
  const [phase, setPhase] = React.useState<AddToCartPhase>("idle");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const revertTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = React.useRef(true);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      // Success auto-revert timer is cleaned up on unmount.
      if (revertTimerRef.current !== null) clearTimeout(revertTimerRef.current);
    };
  }, []);

  // When the paired selector changes the variant, clear stale feedback.
  const variantId = variant?.id;
  React.useEffect(() => {
    setPhase("idle");
    setErrorMessage(null);
    if (revertTimerRef.current !== null) {
      clearTimeout(revertTimerRef.current);
      revertTimerRef.current = null;
    }
  }, [variantId]);

  const noVariant = variant === null;
  const outOfStock = variant !== null && !variant.availableForSale;
  const busy = phase === "busy";

  // Never-actionable states use native disabled — there is nothing to
  // preserve focus for. Busy uses aria-disabled instead: natively disabling
  // a focused control dumps screen-reader focus to the body.
  const nativelyDisabled = noVariant || outOfStock;

  let label: string;
  if (outOfStock) label = "Out of stock";
  else if (busy) label = "Adding…";
  else if (phase === "success") label = "Added";
  else label = "Add to cart";

  const handleClick = async () => {
    // Duplicate clicks while busy are ignored (activation guard, not disabled).
    if (busy || variant === null || !variant.availableForSale) return;

    if (revertTimerRef.current !== null) {
      clearTimeout(revertTimerRef.current);
      revertTimerRef.current = null;
    }
    setErrorMessage(null);
    setPhase("busy");
    setAnnouncement("Adding to cart");

    try {
      await onAdd(variant.id);
      if (!mountedRef.current) return;
      setPhase("success");
      setAnnouncement("Added to cart");
      // Success auto-reverts after ~2s so repeat adds are obvious.
      revertTimerRef.current = setTimeout(() => {
        revertTimerRef.current = null;
        if (mountedRef.current) setPhase("idle");
      }, 2000);
    } catch (error) {
      if (!mountedRef.current) return;
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong. Please try again.";
      // A rejected add shows the error inline and re-enables the button —
      // never left stuck on "Adding…".
      setPhase("error");
      setErrorMessage(message);
      setAnnouncement(`Could not add to cart. ${message}`);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        disabled={nativelyDisabled}
        aria-disabled={busy || undefined}
        onClick={handleClick}
        className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:opacity-70"
      >
        {label}
      </button>

      {/* Every state transition is mirrored in a polite live region. */}
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>

      {phase === "error" && errorMessage !== null && (
        <p className="text-sm text-destructive">{errorMessage}</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Product section                                                     */
/* ------------------------------------------------------------------ */

export default function WithContextProductSection({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (variantId: string) => Promise<void>;
}) {
  const [resolvedVariant, setResolvedVariant] = React.useState<Variant | null>(null);

  const image = product.images[0];

  // Price range across variants for the unresolved state.
  const priceRange = React.useMemo(() => {
    const first = product.variants[0];
    if (first === undefined) return null;
    let min = first.price.current;
    let max = first.price.current;
    for (const v of product.variants) {
      if (v.price.current.amount < min.amount) min = v.price.current;
      if (v.price.current.amount > max.amount) max = v.price.current;
    }
    return { min, max };
  }, [product.variants]);

  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto grid max-w-4xl gap-8 p-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-md border border-border bg-muted">
          {image !== undefined ? (
            <img src={image.src} alt={image.alt} className="h-full w-full object-cover" />
          ) : (
            <div className="flex aspect-square items-center justify-center text-sm text-muted-foreground">
              No image available
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">{product.title}</h1>

            {resolvedVariant !== null ? (
              <PriceDisplay
                current={resolvedVariant.price.current}
                compareAt={resolvedVariant.price.compareAt}
              />
            ) : priceRange !== null ? (
              <PriceRangeDisplay min={priceRange.min} max={priceRange.max} />
            ) : null}

            {product.description !== undefined && product.description !== "" && (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            )}
          </div>

          <VariantSelector
            product={product}
            onVariantChange={(variant) => setResolvedVariant(variant)}
          />

          <AddToCartButton variant={resolvedVariant} onAdd={onAdd} />
        </div>
      </div>
    </section>
  );
}
