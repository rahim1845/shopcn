"use client";

import * as React from "react";

/* ----------------------------------------------------------------------------
 * Types
 * ------------------------------------------------------------------------- */

interface Money {
  /** Integer minor units, e.g. 3500 = $35.00 */
  amount: number;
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

type AddToCartStatus = "idle" | "adding" | "added" | "error";

/* ----------------------------------------------------------------------------
 * Helpers
 * ------------------------------------------------------------------------- */

function formatMoney(money: Money): string {
  try {
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: money.currencyCode,
    });
    // Respect the currency's minor-unit exponent (2 for USD, 0 for JPY, ...).
    const fractionDigits = formatter.resolvedOptions().maximumFractionDigits ?? 2;
    return formatter.format(money.amount / 10 ** fractionDigits);
  } catch {
    // Unknown currency code — fall back to a sane 2-decimal rendering.
    return `${(money.amount / 100).toFixed(2)} ${money.currencyCode}`;
  }
}

function variantMatchesSelection(
  variant: Variant,
  selection: Record<string, string>
): boolean {
  return variant.selectedOptions.every(
    (option) => selection[option.name] === option.value
  );
}

function findVariantForSelection(
  variants: Variant[],
  selection: Record<string, string>
): Variant | undefined {
  return variants.find((variant) => variantMatchesSelection(variant, selection));
}

function buildInitialSelection(product: Product): Record<string, string> {
  const seed =
    product.variants.find((variant) => variant.availableForSale) ??
    product.variants[0];

  const selection: Record<string, string> = {};

  if (seed) {
    for (const option of seed.selectedOptions) {
      selection[option.name] = option.value;
    }
    return selection;
  }

  // No variants at all — fall back to the first value of each option.
  for (const option of product.options) {
    const firstValue = option.values[0];
    if (firstValue !== undefined) {
      selection[option.name] = firstValue;
    }
  }
  return selection;
}

/* ----------------------------------------------------------------------------
 * Component
 * ------------------------------------------------------------------------- */

export default function PlainShadcnProductSection({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (variantId: string) => Promise<void>;
}) {
  const initialSelection = React.useMemo(
    () => buildInitialSelection(product),
    [product]
  );

  const [selection, setSelection] =
    React.useState<Record<string, string>>(initialSelection);
  const [activeImageIndex, setActiveImageIndex] = React.useState(0);
  const [status, setStatus] = React.useState<AddToCartStatus>("idle");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const resetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = React.useRef(true);

  // Reset local state when a different product is mounted into this section.
  React.useEffect(() => {
    setSelection(initialSelection);
    setActiveImageIndex(0);
    setStatus("idle");
    setErrorMessage(null);
  }, [initialSelection]);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const selectedVariant = React.useMemo(
    () => findVariantForSelection(product.variants, selection),
    [product.variants, selection]
  );

  /**
   * A value is "available" when at least one purchasable variant carries this
   * value together with the currently selected values of every other option.
   */
  const isValueAvailable = React.useCallback(
    (optionName: string, value: string): boolean => {
      return product.variants.some(
        (variant) =>
          variant.availableForSale &&
          variant.selectedOptions.every((option) =>
            option.name === optionName
              ? option.value === value
              : selection[option.name] === option.value
          )
      );
    },
    [product.variants, selection]
  );

  const handleSelectValue = React.useCallback(
    (optionName: string, value: string) => {
      setSelection((previous) => ({ ...previous, [optionName]: value }));
      // A new selection invalidates any transient add-to-cart feedback.
      setStatus((previous) => (previous === "adding" ? previous : "idle"));
      setErrorMessage(null);
    },
    []
  );

  const handleAddToCart = React.useCallback(async () => {
    if (
      status === "adding" ||
      !selectedVariant ||
      !selectedVariant.availableForSale
    ) {
      return;
    }

    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    setStatus("adding");
    setErrorMessage(null);

    try {
      await onAdd(selectedVariant.id);
      if (!isMountedRef.current) return;
      setStatus("added");
      resetTimerRef.current = setTimeout(() => {
        if (isMountedRef.current) setStatus("idle");
      }, 2000);
    } catch (error) {
      if (!isMountedRef.current) return;
      setStatus("error");
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong. Please try again."
      );
    }
  }, [onAdd, selectedVariant, status]);

  /* -- Derived display values ---------------------------------------------- */

  const price = selectedVariant?.price ?? product.variants[0]?.price;
  const compareAt = price?.compareAt;
  const isOnSale =
    price !== undefined &&
    compareAt !== undefined &&
    compareAt.amount > price.current.amount;
  const discountPercent = isOnSale
    ? Math.round((1 - price.current.amount / compareAt.amount) * 100)
    : 0;

  const activeImage = product.images[activeImageIndex] ?? product.images[0];

  const isOutOfStock =
    selectedVariant !== undefined && !selectedVariant.availableForSale;
  const isUnavailableCombination = selectedVariant === undefined;
  const isButtonDisabled =
    status === "adding" || isOutOfStock || isUnavailableCombination;

  let buttonLabel: React.ReactNode;
  if (status === "adding") {
    buttonLabel = (
      <>
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
        Adding…
      </>
    );
  } else if (status === "added") {
    buttonLabel = (
      <>
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 6L9 17l-5-5" />
        </svg>
        Added to cart
      </>
    );
  } else if (isOutOfStock) {
    buttonLabel = "Out of stock";
  } else if (isUnavailableCombination) {
    buttonLabel = "Unavailable";
  } else {
    buttonLabel = "Add to cart";
  }

  /* -- Render --------------------------------------------------------------- */

  return (
    <section
      aria-label={product.title}
      className="bg-background text-foreground"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-12">
        {/* Media column */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-border bg-muted">
            {activeImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeImage.src}
                alt={activeImage.alt}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
                No image available
              </div>
            )}
            {isOnSale ? (
              <span className="absolute left-3 top-3 rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
                {discountPercent > 0 ? `Save ${discountPercent}%` : "Sale"}
              </span>
            ) : null}
          </div>

          {product.images.length > 1 ? (
            <div
              className="flex gap-2 overflow-x-auto pb-1"
              role="listbox"
              aria-label="Product images"
              aria-orientation="horizontal"
            >
              {product.images.map((image, index) => {
                const isActive = index === activeImageIndex;
                return (
                  <button
                    key={`${image.src}-${index}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    aria-label={`View image ${index + 1}: ${image.alt}`}
                    onClick={() => setActiveImageIndex(index)}
                    className={
                      "relative h-16 w-16 shrink-0 overflow-hidden rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
                      (isActive
                        ? "border-primary ring-1 ring-primary"
                        : "border-input hover:border-border")
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Details column */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">
              {product.title}
            </h1>

            {price ? (
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-semibold">
                  {formatMoney(price.current)}
                </span>
                {isOnSale && compareAt ? (
                  <>
                    <span className="text-base text-muted-foreground line-through">
                      {formatMoney(compareAt)}
                    </span>
                    <span className="rounded-md border border-border bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                      {discountPercent}% off
                    </span>
                  </>
                ) : null}
              </div>
            ) : null}

            {product.description ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            ) : null}
          </div>

          {/* Option selectors */}
          {product.options.map((option) => {
            const selectedValue = selection[option.name];
            return (
              <fieldset key={option.name} className="flex flex-col gap-3">
                <legend className="text-sm font-medium">
                  {option.name}
                  {selectedValue !== undefined ? (
                    <span className="ml-2 font-normal text-muted-foreground">
                      {selectedValue}
                    </span>
                  ) : null}
                </legend>
                <div
                  className="flex flex-wrap gap-2"
                  role="radiogroup"
                  aria-label={option.name}
                >
                  {option.values.map((value) => {
                    const isSelected = selectedValue === value;
                    const isAvailable = isValueAvailable(option.name, value);
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={
                          isAvailable ? value : `${value} (out of stock)`
                        }
                        onClick={() => handleSelectValue(option.name, value)}
                        className={
                          "relative min-w-[3rem] rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
                          (isSelected
                            ? "border-primary bg-primary text-primary-foreground "
                            : "border-input bg-background hover:bg-muted ") +
                          (isAvailable
                            ? ""
                            : "text-muted-foreground opacity-60 " +
                              (isSelected ? "" : "line-through"))
                        }
                      >
                        {value}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          {/* Add to cart */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isButtonDisabled}
              aria-busy={status === "adding"}
              className={
                "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 " +
                (status === "added"
                  ? "border border-input bg-background text-foreground"
                  : "bg-primary text-primary-foreground hover:bg-primary/90")
              }
            >
              {buttonLabel}
            </button>

            {/* Screen-reader friendly status feedback */}
            <p aria-live="polite" className="min-h-[1.25rem] text-sm">
              {status === "error" && errorMessage ? (
                <span role="alert" className="text-destructive">
                  {errorMessage}
                </span>
              ) : status === "added" && selectedVariant ? (
                <span className="text-muted-foreground">
                  {selectedVariant.title} was added to your cart.
                </span>
              ) : isOutOfStock ? (
                <span className="text-muted-foreground">
                  This combination is currently out of stock.
                </span>
              ) : isUnavailableCombination ? (
                <span className="text-muted-foreground">
                  This combination is not available.
                </span>
              ) : null}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
