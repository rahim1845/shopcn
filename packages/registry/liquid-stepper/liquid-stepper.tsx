"use client";

/**
 * liquid-stepper — quantity control whose buttons pull away and snap back.
 * Contract in ./context.json.
 */

import * as React from "react";
import { Spring, useIntensity } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  label: "Quantity",
  decrease: "Decrease quantity",
  increase: "Increase quantity",
  limit: (max: number) => `Only ${max} available`,
};

export interface LiquidStepperProps {
  value: number;
  onChange?: (quantity: number) => void;
  min?: number;
  /** Stock ceiling, e.g. variant.quantityAvailable. */
  max?: number;
  disabled?: boolean;
  showLabel?: boolean;
  loading?: boolean;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for still. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function LiquidStepper({
  value,
  onChange,
  min = 1,
  max,
  disabled = false,
  showLabel = false,
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
}: LiquidStepperProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();
  const filterId = `goo${id.replace(/\W/g, "")}`;
  const intensity = useIntensity(wanted);
  const box = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const springs = React.useRef<[Spring, Spring] | null>(null);
  const [draft, setDraft] = React.useState<string | null>(null);
  const [hitLimit, setHitLimit] = React.useState(false);

  React.useEffect(() => {
    const made = (["--minus", "--plus"] as const).map(
      (name) => new Spring(0, (x) => box.current?.style.setProperty(name, `${x.toFixed(2)}px`))
    ) as [Spring, Spring];
    springs.current = made;
    return () => made.forEach((spring) => spring.stop());
  }, []);

  if (loading) {
    return <div aria-hidden="true" className={cn("h-10 w-36 animate-pulse rounded-full bg-muted", className)} />;
  }

  const ceiling = max ?? Number.MAX_SAFE_INTEGER;
  const atMin = value <= min;
  const atMax = value >= ceiling;

  const nudge = (side: 0 | 1, allowed: boolean) => {
    if (intensity === "none") return;
    // Outward is away from the number. A refused press only shivers inward.
    const out = side === 0 ? -1 : 1;
    const force = (intensity === "bold" ? 420 : 240) * (allowed ? 1 : -0.45);
    springs.current?.[side].to(0, { stiffness: 380, damping: intensity === "bold" ? 11 : 17 }, out * force);
  };
  const change = (next: number, side: 0 | 1) => {
    const to = Math.min(ceiling, Math.max(min, next));
    nudge(side, to !== value);
    setHitLimit(next > ceiling);
    if (to === value) return;
    onChange?.(to);
    if (intensity !== "none") {
      const from = (to > value ? 1 : -1) * (intensity === "bold" ? 14 : 8);
      input.current?.animate?.(
        [{ transform: `translateY(${from}px)`, opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 220, easing: "cubic-bezier(0.2, 0.9, 0.3, 1.2)" }
      );
    }
  };
  const commit = (raw: string) => {
    setDraft(null);
    const typed = Number.parseInt(raw, 10);
    if (!Number.isNaN(typed) && typed !== value) change(typed, typed > value ? 1 : 0);
  };

  const side = "absolute top-0 size-10 rounded-full";
  const button = cn(
    side,
    "grid place-items-center text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:text-muted-foreground aria-disabled:opacity-60 disabled:opacity-50"
  );
  // Physical left/right, so the two springs never need to know the direction.
  const minus = { left: 0, transform: "translateX(var(--minus, 0px))" };
  const plus = { right: 0, transform: "translateX(var(--plus, 0px))" };
  const icon = (path: string) => (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
      <path d={path} />
    </svg>
  );

  return (
    <div className={cn("inline-flex flex-col gap-2", className)}>
      <label htmlFor={id} className={showLabel ? "text-sm font-medium" : "sr-only"}>
        {labels.label}
      </label>
      <div ref={box} dir="ltr" className={cn("relative h-10 w-36", disabled && "opacity-60")}>
        <svg aria-hidden="true" className="absolute size-0">
          <filter id={filterId} x="-20%" y="-40%" width="140%" height="180%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={5} />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
          </filter>
        </svg>
        <span aria-hidden="true" className="absolute inset-0 text-muted" style={intensity === "none" ? undefined : { filter: `url(#${filterId})` }}>
          <span className={cn(side, "bg-current")} style={minus} />
          <span className="absolute inset-x-5 inset-y-0 bg-current" />
          <span className={cn(side, "bg-current")} style={plus} />
        </span>
        <button
          type="button"
          aria-label={labels.decrease}
          disabled={disabled}
          aria-disabled={(!disabled && atMin) || undefined}
          onClick={() => change(value - 1, 0)}
          className={button}
          style={minus}
        >
          {icon("M3.500 8h9")}
        </button>
        <input
          ref={input}
          id={id}
          role="spinbutton"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          value={draft ?? String(value)}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={(event) => draft !== null && commit(event.target.value)}
          onKeyDown={(event) => {
            const moves: Record<string, () => void> = {
              Enter: () => commit(event.currentTarget.value),
              ArrowUp: () => change(value + 1, 1),
              ArrowDown: () => change(value - 1, 0),
              Home: () => change(min, 0),
            };
            if (max !== undefined) moves.End = () => change(max, 1);
            const act = moves[event.key];
            if (!act) return;
            event.preventDefault();
            setDraft(null);
            act();
          }}
          className="absolute inset-x-11 inset-y-1 rounded-full bg-transparent text-center text-sm font-semibold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="button"
          aria-label={labels.increase}
          disabled={disabled}
          aria-disabled={(!disabled && atMax) || undefined}
          onClick={() => change(value + 1, 1)}
          className={button}
          style={plus}
        >
          {icon("M8 3.500v9M3.500 8h9")}
        </button>
      </div>
      <p role="status" className={hitLimit && max !== undefined ? "text-xs text-muted-foreground" : "sr-only"}>
        {hitLimit && max !== undefined ? labels.limit(max) : ""}
      </p>
    </div>
  );
}
