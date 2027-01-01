"use client";

/**
 * liquid-switch — pick one of a few; the highlight flows to it like a drop.
 * Contract in ./context.json.
 */

import * as React from "react";
import { useIntensity, useLiquidIndicator } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface LiquidSwitchOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface LiquidSwitchProps {
  /** Says what is being chosen: "Delivery or pickup". */
  label: string;
  options: LiquidSwitchOption[];
  value: string;
  onChange?: (value: string) => void;
  /** Show the label above instead of only to screen readers. */
  showLabel?: boolean;
  loading?: boolean;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for still. */
  intensity?: Intensity;
  className?: string;
}

export function LiquidSwitch({
  label,
  options,
  value,
  onChange,
  showLabel = false,
  loading = false,
  intensity: wanted,
  className,
}: LiquidSwitchProps) {
  const name = React.useId();
  const intensity = useIntensity(wanted);
  const list = React.useRef<HTMLDivElement>(null);
  const drop = React.useRef<HTMLSpanElement>(null);
  useLiquidIndicator(list, drop, loading ? null : value, intensity);

  if (loading) {
    return <div aria-hidden="true" className={cn("h-11 w-64 max-w-full animate-pulse rounded-full bg-muted", className)} />;
  }

  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className={showLabel ? "mb-2 text-sm font-medium" : "sr-only"}>{label}</legend>
      <div ref={list} className="relative flex w-full rounded-full bg-muted p-1">
        <span
          ref={drop}
          aria-hidden="true"
          className="absolute inset-y-1 left-0 rounded-full bg-primary opacity-0"
        />
        {options.map((option) => {
          const active = option.value === value;
          return (
            <label
              key={option.value}
              data-active={active}
              className={cn(
                "relative flex h-9 min-w-0 flex-1 cursor-pointer select-none items-center justify-center rounded-full px-4 text-sm font-medium transition-colors duration-200",
                "has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring has-[input:focus-visible]:ring-offset-2 has-[input:focus-visible]:ring-offset-background",
                active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                option.disabled && "cursor-not-allowed line-through opacity-60"
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={active}
                disabled={option.disabled}
                onChange={() => onChange?.(option.value)}
                className="absolute inset-0 size-full cursor-[inherit] appearance-none rounded-full opacity-0"
              />
              <span className="truncate">{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
