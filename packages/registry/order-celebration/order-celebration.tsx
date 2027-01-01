"use client";

/**
 * order-celebration — the order is placed: a drawn check and one short shower.
 * Contract in ./context.json.
 */

import * as React from "react";
import { burst, themeColors, useIntensity } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  title: "Order placed",
  order: (number: string) => `Order ${number}`,
};

export interface OrderCelebrationProps extends Omit<React.ComponentPropsWithoutRef<"section">, "title"> {
  orderNumber: string;
  /** What happens next: "We'll email you when it ships." */
  message?: React.ReactNode;
  /** Pass false when the page is opened again later: same content, no show. */
  celebrate?: boolean;
  /** Moves focus to the title, for apps that swap the page without a reload. */
  focusOnMount?: boolean;
  loading?: boolean;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for still. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
  /** Links and buttons under the message. */
  children?: React.ReactNode;
}

export function OrderCelebration({
  orderNumber,
  message,
  celebrate = true,
  focusOnMount = false,
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
  children,
  ...rest
}: OrderCelebrationProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const headingId = React.useId();
  const intensity = useIntensity(wanted);
  const badge = React.useRef<HTMLSpanElement>(null);
  const tick = React.useRef<SVGPathElement>(null);
  const title = React.useRef<HTMLHeadingElement>(null);

  React.useEffect(() => {
    if (focusOnMount && !loading) title.current?.focus();
  }, [focusOnMount, loading]);

  React.useEffect(() => {
    const el = badge.current;
    if (!el || loading || !celebrate || intensity === "none") return;
    const bold = intensity === "bold";
    el.animate?.([{ transform: "scale(0.4)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], {
      duration: bold ? 620 : 460,
      easing: bold ? "cubic-bezier(0.3, 2, 0.5, 1)" : "cubic-bezier(0.3, 1.5, 0.6, 1)",
    });
    tick.current?.animate?.([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 320,
      delay: 220,
      fill: "backwards",
      easing: "ease-out",
    });
    let stop = () => {};
    // The shower leaves as the badge reaches full size, not before.
    const timer = setTimeout(() => {
      stop = burst(el, {
        colors: themeColors(el, ["primary", "success", "warning", "price-sale"]),
        shape: "paper",
        count: bold ? 90 : 28,
        speed: bold ? 680 : 480,
        angle: -Math.PI / 2,
        spread: bold ? 1.2 : 0.85,
        gravity: bold ? 620 : 520,
        life: bold ? 2.2 : 1.5,
        size: bold ? 7 : 5.5,
      });
    }, 180);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [orderNumber, celebrate, intensity, loading]);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("flex flex-col items-center gap-3 py-4", className)}>
        <div className="size-16 animate-pulse rounded-full bg-muted" />
        <div className="h-7 w-40 animate-pulse rounded bg-muted" />
        <div className="h-4 w-56 max-w-full animate-pulse rounded bg-muted" />
      </div>
    );
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex flex-col items-center gap-4 py-4 text-center", className)}
      {...rest}
    >
      <span ref={badge} aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-success text-success-foreground">
        <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round">
          <path ref={tick} d="m5.500 12.500 4.200 4.200 8.800-9" pathLength={1} strokeDasharray={1} />
        </svg>
      </span>
      <div className="space-y-1">
        <h2 ref={title} id={headingId} tabIndex={-1} className="text-2xl font-semibold tracking-tight focus:outline-none">
          {labels.title}
        </h2>
        <p className="text-sm font-medium tabular-nums">{labels.order(orderNumber)}</p>
        {message ? <p className="max-w-sm text-balance text-sm text-muted-foreground">{message}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap justify-center gap-2">{children}</div> : null}
    </section>
  );
}
