"use client";

/**
 * wishlist-burst — save button whose heart springs and throws a few sparks.
 * Contract in ./context.json.
 */

import * as React from "react";
import { Spring, burst, themeColors, useIntensity } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  name: (title: string) => `Save ${title}`,
  saved: "Saved",
  removed: "Removed from saved",
};

export interface WishlistBurstProps
  extends Omit<React.ComponentPropsWithoutRef<"button">, "onToggle" | "children"> {
  productTitle: string;
  saved: boolean;
  onToggle?: (saved: boolean) => void;
  /** How many people saved it. Leave out to show the heart alone. */
  count?: number;
  /** Shown when saving failed and the heart went back. */
  failureMessage?: string | null;
  loading?: boolean;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for still. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function WishlistBurst({
  productTitle,
  saved,
  onToggle,
  count,
  failureMessage = null,
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
  disabled,
  ...rest
}: WishlistBurstProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const intensity = useIntensity(wanted);
  const heart = React.useRef<SVGSVGElement>(null);
  const size = React.useRef<Spring | null>(null);
  const [said, setSaid] = React.useState("");

  React.useEffect(() => {
    const spring = new Spring(
      1,
      (value) => {
        if (heart.current) heart.current.style.transform = `scale(${value})`;
      },
      0.001
    );
    size.current = spring;
    return () => spring.stop();
  }, []);

  if (loading) {
    return <span aria-hidden="true" className={cn("inline-block size-11 animate-pulse rounded-full bg-muted", className)} />;
  }

  const toggle = () => {
    const next = !saved;
    setSaid(next ? labels.saved : labels.removed);
    onToggle?.(next);
    const el = heart.current;
    if (!el || intensity === "none") return;
    const bold = intensity === "bold";
    // Squeezed first, then let go: the spring does the overshoot.
    size.current?.to(1, { stiffness: 420, damping: bold ? 11 : 16 }, next ? (bold ? -15 : -10) : -5);
    if (!next) return;
    burst(el.parentElement!, {
      colors: themeColors(el, bold ? ["price-sale", "warning", "primary"] : ["price-sale"]),
      count: bold ? 24 : 9,
      speed: bold ? 260 : 150,
      gravity: bold ? 260 : 80,
      life: bold ? 0.9 : 0.6,
      size: bold ? 6 : 4.5,
    });
  };

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        aria-label={labels.name(productTitle)}
        aria-pressed={saved}
        disabled={disabled}
        onClick={toggle}
        className={cn(
          "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-muted text-sm font-medium tabular-nums transition-colors hover:bg-muted/70",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-50",
          count !== undefined && "px-4",
          className
        )}
        {...rest}
      >
        <span className="grid size-5 place-items-center">
          <svg
            ref={heart}
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={cn("size-5 transition-colors", saved && "text-price-sale")}
            fill={saved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinejoin="round"
          >
            <path d="M12 20.500 4.700 13.200a5 5 0 0 1 7.100-7.100l.2.2.2-.2a5 5 0 0 1 7.100 7.100Z" />
          </svg>
        </span>
        {count !== undefined ? <span aria-hidden="true">{count.toLocaleString("en-US")}</span> : null}
      </button>
      <span role="status" className={failureMessage ? "text-xs text-destructive" : "sr-only"}>
        {failureMessage ?? said}
      </span>
    </span>
  );
}
