"use client";

/**
 * pagination-load-more — load-more with progress + announcements.
 * Contract in ./context.json.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  progress: (shown: number, total: number, noun: string) =>
    `Showing ${shown} of ${total} ${noun}`,
  button: "Load more",
  loading: "Loading…",
  loaded: (count: number, noun: string) => `${count} more ${noun} loaded`,
  noun: "products",
};

export interface PaginationLoadMoreProps {
  shownCount: number;
  totalCount: number;
  onLoadMore?: () => void;
  /** Request in flight (consumer-owned). */
  loadingMore?: boolean;
  /** Initial listing still loading. */
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function PaginationLoadMore({
  shownCount,
  totalCount,
  onLoadMore,
  loadingMore = false,
  loading = false,
  labels: labelOverrides,
  className,
}: PaginationLoadMoreProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  // Announce the delta whenever shownCount grows.
  const previous = React.useRef(shownCount);
  const [announcement, setAnnouncement] = React.useState("");
  React.useEffect(() => {
    if (shownCount > previous.current) {
      setAnnouncement(labels.loaded(shownCount - previous.current, labels.noun));
    }
    previous.current = shownCount;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownCount]);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("flex flex-col items-center gap-2", className)}>
        <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
        <div className="h-10 w-28 animate-pulse rounded-md bg-muted" />
      </div>
    );
  }

  const complete = shownCount >= totalCount;

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <p className="text-sm text-muted-foreground">
        {labels.progress(Math.min(shownCount, totalCount), totalCount, labels.noun)}
      </p>
      {!complete ? (
        <button
          type="button"
          aria-disabled={loadingMore || undefined}
          onClick={() => {
            if (!loadingMore) onLoadMore?.();
          }}
          className="rounded-md border border-input px-6 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:opacity-60"
        >
          {loadingMore ? labels.loading : labels.button}
        </button>
      ) : null}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
