"use client";

/**
 * sort-dropdown — native labeled select. Contract in ./context.json.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  label: "Sort by",
};

export interface SortOption {
  value: string;
  label: string;
}

export interface SortDropdownProps {
  options: SortOption[];
  value: string;
  onChange?: (value: string) => void;
  labelHidden?: boolean;
  disabled?: boolean;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function SortDropdown({
  options,
  value,
  onChange,
  labelHidden = false,
  disabled = false,
  loading = false,
  labels: labelOverrides,
  className,
}: SortDropdownProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("h-9 w-40 animate-pulse rounded-md bg-muted", className)} />
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <label htmlFor={id} className={cn("shrink-0 text-sm text-muted-foreground", labelHidden && "sr-only")}>
        {labels.label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.value)}
        className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
