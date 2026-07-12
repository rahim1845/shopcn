"use client";

/**
 * add-to-cart-button — async-safe primary CTA. Contract in ./context.json.
 */

import * as React from "react";
import type { Variant } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  idle: "Add to cart",
  busy: "Adding…",
  busyAnnouncement: "Adding to cart",
  success: "Added",
  successAnnouncement: "Added to cart",
  outOfStock: "Out of stock",
  error: "Something went wrong. Please try again.",
};

type Phase = "idle" | "busy" | "success" | "error";

export interface AddToCartButtonProps
  extends Omit<React.ComponentPropsWithoutRef<"button">, "onClick" | "children"> {
  /** The resolved variant, or null while the selection is incomplete/invalid. */
  variant: Variant | null;
  /** Called on activation; a rejected promise shows the error state. */
  onAdd?: (variant: Variant) => Promise<void> | void;
  /** Skeleton while product data streams in. */
  loading?: boolean;
  /** How long the success label holds before reverting (ms). */
  successDurationMs?: number;
  /** Microcopy overrides (i18n). */
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function AddToCartButton({
  variant,
  onAdd,
  loading = false,
  successDurationMs = 2000,
  labels: labelOverrides,
  className,
  disabled,
  ...rest
}: AddToCartButtonProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const [phase, setPhase] = React.useState<Phase>("idle");
  const revertTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(revertTimer.current), []);

  const outOfStock = variant !== null && !variant.availableForSale;
  const neverActionable = variant === null || outOfStock || disabled === true;

  const activate = async () => {
    if (neverActionable || phase === "busy" || !variant) return;
    clearTimeout(revertTimer.current);
    setPhase("busy");
    try {
      await onAdd?.(variant);
      setPhase("success");
      revertTimer.current = setTimeout(() => setPhase("idle"), successDurationMs);
    } catch {
      setPhase("error");
    }
  };

  if (loading) {
    return (
      <span
        aria-hidden="true"
        className={cn("inline-block h-10 w-full max-w-48 animate-pulse rounded-md bg-muted", className)}
      />
    );
  }

  const label = outOfStock
    ? labels.outOfStock
    : phase === "busy"
      ? labels.busy
      : phase === "success"
        ? labels.success
        : labels.idle;

  const announcement =
    phase === "busy"
      ? labels.busyAnnouncement
      : phase === "success"
        ? labels.successAnnouncement
        : phase === "error"
          ? labels.error
          : "";

  return (
    <span className="inline-flex w-full flex-col gap-1.5">
      <button
        type="button"
        // Never-actionable → native disabled (nothing to preserve focus for).
        // Busy → aria-disabled + guard, keeping focus and the announcement.
        disabled={neverActionable}
        aria-disabled={phase === "busy" || undefined}
        onClick={() => void activate()}
        className={cn(
          "inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors",
          "hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-50",
          phase === "busy" && "opacity-80",
          className
        )}
        {...rest}
      >
        {label}
      </button>
      {/* Announcements + inline error. The status region is always mounted so
          screen readers reliably pick up content changes. */}
      <span role="status" className={phase === "error" ? "text-sm text-destructive" : "sr-only"}>
        {announcement}
      </span>
    </span>
  );
}
