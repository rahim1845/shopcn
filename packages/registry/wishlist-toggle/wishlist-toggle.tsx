"use client";

/**
 * wishlist-toggle — APG toggle button for save-for-later.
 * Contract in ./context.json.
 */

import type * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  name: (title: string) => `Save ${title}`,
  /** Only used with showLabel; must start with the `saved` text. */
  nameSaved: (title: string) => `Saved ${title}`,
  save: "Save",
  saved: "Saved",
  announceSaved: "Saved",
  announceRemoved: "Removed from saved",
};

export interface WishlistToggleProps
  extends Omit<React.ComponentPropsWithoutRef<"button">, "onToggle" | "children"> {
  productTitle: string;
  saved: boolean;
  onToggle?: (saved: boolean) => void;
  /** Set after a failed optimistic flip (announced politely). */
  failureMessage?: string | null;
  /** Show the visible Save/Saved text next to the icon. */
  showLabel?: boolean;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function WishlistToggle({
  productTitle,
  saved,
  onToggle,
  failureMessage = null,
  showLabel = false,
  loading = false,
  labels: labelOverrides,
  className,
  disabled,
  ...rest
}: WishlistToggleProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <span
        aria-hidden="true"
        className={cn("inline-block size-9 animate-pulse rounded-md bg-muted", className)}
      />
    );
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        // Icon only: the name stays put and aria-pressed carries the state.
        // With visible text the words change instead, so the name follows them
        // (voice control: "click Saved") and the state isn't said twice.
        aria-label={showLabel && saved ? labels.nameSaved(productTitle) : labels.name(productTitle)}
        aria-pressed={showLabel ? undefined : saved}
        disabled={disabled}
        onClick={() => onToggle?.(!saved)}
        className={cn(
          "group/save inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-input text-sm font-medium transition-colors",
          showLabel ? "px-3.5" : "w-9",
          "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50",
          saved && "text-price-sale",
          className
        )}
        {...rest}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          // Remounts on save, so the filled heart pops in once.
          key={String(saved)}
          className={cn(
            "size-4 motion-safe:group-active/save:scale-90",
            saved &&
              "transition-transform duration-300 [transition-timing-function:cubic-bezier(0.3,2,0.5,1)] motion-safe:starting:scale-50"
          )}
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
        {showLabel ? <span aria-hidden="true">{saved ? labels.saved : labels.save}</span> : null}
      </button>
      <span role="status" className={failureMessage ? "text-xs text-destructive" : "sr-only"}>
        {failureMessage ?? (saved ? labels.announceSaved : "")}
      </span>
    </span>
  );
}
