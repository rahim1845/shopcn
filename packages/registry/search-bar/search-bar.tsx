"use client";

/**
 * search-bar — store search form. Contract in ./context.json.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  label: "Search products",
  submit: "Search",
  clear: "Clear search",
  searching: "Searching…",
};

export interface SearchBarProps {
  /** Controlled value (pair with onValueChange); uncontrolled otherwise. */
  value?: string;
  onValueChange?: (value: string) => void;
  onSearch?: (query: string) => void;
  /** Consumer-owned request state; announced politely. */
  searching?: boolean;
  disabled?: boolean;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function SearchBar({
  value,
  onValueChange,
  onSearch,
  searching = false,
  disabled = false,
  loading = false,
  labels: labelOverrides,
  className,
}: SearchBarProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [internal, setInternal] = React.useState("");
  const current = value ?? internal;

  const setValue = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("h-9 w-56 animate-pulse rounded-md bg-muted", className)} />
    );
  }

  return (
    <form
      role="search"
      className={cn("flex items-center gap-1.5", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const query = current.trim();
        if (query !== "") onSearch?.(query);
      }}
    >
      <label htmlFor={id} className="sr-only">
        {labels.label}
      </label>
      <div className="relative flex-1">
        <input
          ref={inputRef}
          id={id}
          type="search"
          placeholder={labels.label}
          value={current}
          disabled={disabled}
          autoComplete="off"
          onChange={(event) => setValue(event.target.value)}
          className="h-9 w-full rounded-md border border-input bg-background px-3 pe-8 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 [&::-webkit-search-cancel-button]:hidden"
        />
        {current !== "" && !disabled ? (
          <button
            type="button"
            aria-label={labels.clear}
            onClick={() => {
              setValue("");
              inputRef.current?.focus();
            }}
            className="absolute end-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span aria-hidden="true">✕</span>
          </button>
        ) : null}
      </div>
      <button
        type="submit"
        disabled={disabled}
        className="h-9 rounded-md border border-input px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      >
        {labels.submit}
      </button>
      <span role="status" className="sr-only">
        {searching ? labels.searching : ""}
      </span>
    </form>
  );
}
