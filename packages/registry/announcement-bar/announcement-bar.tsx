"use client";

/**
 * announcement-bar — sitewide message strip. Contract in ./context.json.
 */

import type * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  region: "Announcement",
  dismiss: "Dismiss announcement",
};

export interface AnnouncementBarProps extends React.ComponentPropsWithoutRef<"aside"> {
  message: string;
  href?: string;
  linkLabel?: string;
  /** Presence enables the dismiss button; persistence is the store's job. */
  onDismiss?: () => void;
  intent?: "neutral" | "sale";
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function AnnouncementBar({
  message,
  href,
  linkLabel,
  onDismiss,
  intent = "neutral",
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: AnnouncementBarProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <aside aria-label={labels.region} aria-busy="true" className={className} {...rest}>
        <div aria-hidden="true" className="h-9 animate-pulse bg-muted" />
      </aside>
    );
  }

  return (
    <aside
      aria-label={labels.region}
      className={cn(
        "flex items-center justify-center gap-3 px-4 py-1.5 text-center text-sm",
        intent === "sale" ? "bg-price-sale text-destructive-foreground" : "bg-foreground text-background",
        className
      )}
      {...rest}
    >
      <p className="min-w-0">
        {message}
        {href && linkLabel ? (
          <>
            {" "}
            <a
              href={href}
              className="underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {linkLabel}
            </a>
          </>
        ) : null}
      </p>
      {onDismiss ? (
        <button
          type="button"
          aria-label={labels.dismiss}
          onClick={onDismiss}
          className="grid size-7 shrink-0 place-items-center rounded-md opacity-80 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span aria-hidden="true">✕</span>
        </button>
      ) : null}
    </aside>
  );
}
