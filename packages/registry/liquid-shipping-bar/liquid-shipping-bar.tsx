"use client";

/**
 * liquid-shipping-bar — progress to free shipping that pours and settles.
 * Contract in ./context.json.
 */

import * as React from "react";
import type { Money } from "@/lib/commerce-types";
import { SPRING, Spring, burst, themeColors, useIntensity } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/registry/price/price";

const DEFAULT_LABELS = {
  remaining: (amount: string) => `You're ${amount} away from free shipping`,
  reached: "You've unlocked free shipping",
};

export interface LiquidShippingBarProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  /** The amount that counts toward the threshold, after discounts. */
  subtotal: Money;
  threshold: Money;
  loading?: boolean;
  locale?: string;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for still. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function LiquidShippingBar({
  subtotal,
  threshold,
  loading = false,
  locale = "en-US",
  intensity: wanted,
  labels: labelOverrides,
  className,
  ...rest
}: LiquidShippingBarProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();
  const intensity = useIntensity(wanted);
  const tank = React.useRef<HTMLDivElement>(null);
  const edge = React.useRef<SVGPathElement>(null);
  const springs = React.useRef<{ level: Spring; slosh: Spring } | null>(null);
  const seen = React.useRef<{ percent: number; reached: boolean } | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const valid = subtotal.currencyCode === threshold.currencyCode && threshold.amount > 0;
  const percent = valid ? Math.max(0, Math.min(100, (subtotal.amount / threshold.amount) * 100)) : 0;
  const reached = valid && subtotal.amount >= threshold.amount;
  const unlocked = labels.reached;

  React.useEffect(() => {
    const el = tank.current;
    if (!el) return;
    const both = (springs.current ??= {
      level: new Spring(percent, (value) => tank.current?.style.setProperty("--level", `${value.toFixed(2)}%`)),
      // How far the surface leans. It keeps swinging after the level is there.
      slosh: new Spring(0, (lean) => {
        const l = Math.max(-8, Math.min(6.5, lean));
        edge.current?.setAttribute("d", `M0 0H10C${13.5 + l} 6 ${13.5 - l} 14 10 20H0Z`);
      }),
    });
    const last = seen.current;
    seen.current = { percent, reached };
    if (!last || intensity === "none") {
      both.level.jump(percent);
      both.slosh.jump(0);
    } else if (last.percent !== percent) {
      const bold = intensity === "bold";
      both.level.to(percent, bold ? SPRING.bold : { stiffness: 120, damping: 18 });
      const push = Math.sign(percent - last.percent) * Math.min(1, Math.abs(percent - last.percent) / 25 + 0.35);
      both.slosh.to(0, { stiffness: 190, damping: bold ? 3.2 : 5.5 }, push * (bold ? 190 : 110));
    }
    if (last && reached && !last.reached) {
      setAnnouncement(unlocked);
      if (intensity !== "none") {
        burst(el, {
          colors: themeColors(el, ["success"]),
          count: intensity === "bold" ? 26 : 10,
          speed: intensity === "bold" ? 260 : 150,
          angle: -Math.PI / 2,
          spread: 1.1,
          from: { x: getComputedStyle(el).direction === "rtl" ? 0.03 : 0.97, y: 0.3 },
        });
      }
    }
    return () => {
      both.level.stop();
      both.slosh.stop();
    };
  }, [percent, reached, intensity, unlocked, loading]);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("space-y-2", className)}>
        <div className="h-4 w-48 animate-pulse rounded bg-muted" />
        <div className="h-5 animate-pulse rounded-full bg-muted" />
      </div>
    );
  }

  // Two currencies can't be compared: a data error, so show nothing.
  if (!valid) return null;

  const left = { amount: Math.max(0, threshold.amount - subtotal.amount), currencyCode: threshold.currencyCode };

  return (
    <div className={cn("space-y-2", className)} {...rest}>
      <p id={id} className={cn("text-sm", reached ? "font-medium text-success" : "text-muted-foreground")}>
        {reached ? labels.reached : labels.remaining(formatMoney(left, locale))}
      </p>
      <div
        ref={tank}
        role="progressbar"
        aria-labelledby={id}
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative h-5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn("absolute inset-y-0 start-0 transition-colors duration-500", reached ? "text-success" : "text-primary")}
          style={{ width: "var(--level, 0%)" }}
        >
          <span aria-hidden="true" className="absolute inset-0 bg-current" />
          {/* The free surface: a strip that hangs over the end of the fill. */}
          {percent > 0 && percent < 100 ? (
            <svg aria-hidden="true" viewBox="0 0 20 20" preserveAspectRatio="none" className="absolute -end-2.5 inset-y-0 h-full w-5 rtl:-scale-x-100">
              <path ref={edge} d="M0 0H10C13.500 6 13.500 14 10 20H0Z" fill="currentColor" />
            </svg>
          ) : null}
        </div>
      </div>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
