"use client";

/**
 * buy-now-button — skip-cart checkout CTA. Contract in ./context.json.
 */

import * as React from "react";
import type { Variant } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  idle: "Buy now",
  busy: "Preparing checkout…",
  busyAnnouncement: "Preparing checkout",
  outOfStock: "Out of stock",
  error: "Checkout couldn't start. Please try again.",
};

type Phase = "idle" | "busy" | "error";

export interface BuyNowButtonProps
  extends Omit<React.ComponentPropsWithoutRef<"button">, "onClick" | "children"> {
  variant: Variant | null;
  onBuyNow?: (variant: Variant) => Promise<void> | void;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function BuyNowButton({
  variant,
  onBuyNow,
  loading = false,
  labels: labelOverrides,
  className,
  disabled,
  ...rest
}: BuyNowButtonProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const [phase, setPhase] = React.useState<Phase>("idle");

  const outOfStock = variant !== null && !variant.availableForSale;
  const neverActionable = variant === null || outOfStock || disabled === true;

  const activate = async () => {
    // Hard double-submit guard: the failure mode here is a double CHARGE.
    if (neverActionable || phase === "busy" || !variant) return;
    setPhase("busy");
    try {
      await onBuyNow?.(variant);
      setPhase("idle"); // consumer navigates on resolve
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

  const label = outOfStock ? labels.outOfStock : phase === "busy" ? labels.busy : labels.idle;
  const announcement =
    phase === "busy" ? labels.busyAnnouncement : phase === "error" ? labels.error : "";

  return (
    <span className="inline-flex w-full flex-col gap-1.5">
      <button
        type="button"
        disabled={neverActionable}
        aria-disabled={phase === "busy" || undefined}
        onClick={() => void activate()}
        className={cn(
          // Secondary by design: add-to-cart owns the primary emphasis.
          "inline-flex h-10 w-full items-center justify-center rounded-md border border-input bg-background px-6 text-sm font-medium transition-[background-color,scale] motion-safe:active:scale-[0.98]",
          "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-50",
          phase === "busy" && "opacity-80",
          className
        )}
        {...rest}
      >
        {label}
      </button>
      <span role="status" className={phase === "error" ? "text-sm text-destructive" : "sr-only"}>
        {announcement}
      </span>
    </span>
  );
}
