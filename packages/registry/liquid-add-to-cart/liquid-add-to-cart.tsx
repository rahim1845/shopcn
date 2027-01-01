"use client";

/**
 * liquid-add-to-cart — the button splits off a drop that holds the cart count.
 * Contract in ./context.json.
 */

import * as React from "react";
import { SPRING, Spring, useIntensity } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  idle: "Add to cart",
  busy: "Adding…",
  soldOut: "Sold out",
  added: (count: number) => `Added. ${count} in your cart`,
  cart: (count: number) => `Open cart, ${count} ${count === 1 ? "item" : "items"}`,
  error: "That didn't work. Please try again.",
};

export interface LiquidAddToCartProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  /** How many are in the cart already. The drop shows from 1 up. */
  count: number;
  /** Raise `count` when it resolves; a rejected promise shows the error. */
  onAdd?: () => Promise<void> | void;
  /** Makes the drop a link to the cart. */
  cartHref?: string;
  soldOut?: boolean;
  loading?: boolean;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for still. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

/** Drop (3rem) plus the gap that lets it let go of the button. */
const ROOM = "3.625rem";

export function LiquidAddToCart({
  count,
  onAdd,
  cartHref,
  soldOut = false,
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
  ...rest
}: LiquidAddToCartProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const intensity = useIntensity(wanted);
  const filterId = `goo${React.useId().replace(/\W/g, "")}`;
  const [phase, setPhase] = React.useState<"idle" | "busy" | "error">("idle");
  const [said, setSaid] = React.useState("");
  const box = React.useRef<HTMLDivElement>(null);
  const split = React.useRef<Spring | null>(null);
  const before = React.useRef<number | null>(null);
  const shown = count > 0;

  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    const spring = (split.current ??= new Spring(
      0,
      (value) => box.current?.style.setProperty("--split", value.toFixed(4)),
      0.001
    ));
    const last = before.current;
    before.current = count;
    // Already in the cart when the page opened: nothing to celebrate.
    if (last === null || intensity === "none") spring.jump(shown ? 1 : 0);
    else if (last !== count) {
      // One more: the drop is pulled back in, then thrown out again.
      const kick = shown && last > 0 ? (intensity === "bold" ? -16 : -8) : 0;
      spring.to(shown ? 1 : 0, intensity === "bold" ? SPRING.bold : { stiffness: 220, damping: 20 }, kick);
    }
    return () => spring.stop();
  }, [count, shown, intensity, loading]);

  if (loading) {
    return <div aria-hidden="true" className={cn("h-12 w-full animate-pulse rounded-full bg-muted", className)} />;
  }

  const add = async () => {
    if (phase === "busy" || soldOut) return;
    setPhase("busy");
    setSaid("");
    try {
      await onAdd?.();
      setPhase("idle");
      setSaid(labels.added(count + 1));
    } catch {
      setPhase("error");
    }
  };

  const width = `calc(100% - clamp(0, var(--split, 0), 1.3) * ${ROOM})`;
  const drop = "absolute inset-y-0 end-0 grid size-12 place-items-center rounded-full";
  const ring =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
  const number = (
    <span
      key={count}
      aria-hidden="true"
      className="block text-sm font-semibold tabular-nums transition duration-300 motion-reduce:transition-none motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0"
    >
      {count > 99 ? "99+" : count}
    </span>
  );

  return (
    <div className={cn("w-full space-y-1.5", className)} {...rest}>
      <div ref={box} className="relative h-12 w-full">
        <svg aria-hidden="true" className="absolute size-0">
          <filter id={filterId} x="-10%" y="-40%" width="120%" height="180%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={6} />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
          </filter>
        </svg>
        <span
          aria-hidden="true"
          className={cn("absolute inset-0", soldOut ? "text-muted" : "text-primary")}
          style={intensity === "none" ? undefined : { filter: `url(#${filterId})` }}
        >
          {shown ? <span className={cn(drop, "bg-current")} /> : null}
          <span className="absolute inset-y-0 start-0 rounded-full bg-current" style={{ width }} />
        </span>
        <button
          type="button"
          disabled={soldOut}
          aria-disabled={phase === "busy" || undefined}
          onClick={() => void add()}
          className={cn(
            "absolute inset-y-0 start-0 overflow-hidden whitespace-nowrap rounded-full px-5 text-sm font-medium text-primary-foreground transition-transform motion-safe:active:scale-[0.97] disabled:text-muted-foreground",
            ring
          )}
          style={{ width }}
        >
          {soldOut ? labels.soldOut : phase === "busy" ? labels.busy : labels.idle}
        </button>
        {shown && cartHref ? (
          <a href={cartHref} aria-label={labels.cart(count)} className={cn(drop, "text-primary-foreground", ring)}>
            {number}
          </a>
        ) : shown ? (
          <span className={cn(drop, soldOut ? "text-muted-foreground" : "text-primary-foreground")}>{number}</span>
        ) : null}
      </div>
      <p role="status" className={phase === "error" ? "text-sm text-destructive" : "sr-only"}>
        {phase === "error" ? labels.error : said}
      </p>
    </div>
  );
}
