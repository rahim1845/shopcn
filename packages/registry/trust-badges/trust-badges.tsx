/**
 * trust-badges — concrete reassurance items. Contract in ./context.json.
 * Static; server-component friendly.
 */

import type * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  list: "Store guarantees",
};

export interface TrustItem {
  id: string;
  label: string;
  description?: string;
  /** Decorative consumer icon node. */
  icon?: React.ReactNode;
}

export interface TrustBadgesProps extends React.ComponentPropsWithoutRef<"ul"> {
  items: TrustItem[];
  orientation?: "row" | "stacked";
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function TrustBadges({
  items,
  orientation = "row",
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: TrustBadgesProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <ul aria-label={labels.list} aria-busy="true" className={cn("flex list-none gap-4 p-0", className)} {...rest}>
        {[0, 1, 2].map((i) => (
          <li key={i} aria-hidden="true" className="h-4 w-24 animate-pulse rounded bg-muted" />
        ))}
      </ul>
    );
  }

  if (items.length === 0) return null;

  return (
    <ul
      aria-label={labels.list}
      className={cn(
        "list-none p-0",
        orientation === "row" ? "flex flex-wrap gap-x-6 gap-y-2" : "flex flex-col gap-3",
        className
      )}
      {...rest}
    >
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-2">
          {item.icon ? (
            <span aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground">
              {item.icon}
            </span>
          ) : null}
          <span className="flex min-w-0 flex-col">
            <span className="text-sm font-medium">{item.label}</span>
            {item.description ? (
              <span className="text-xs text-muted-foreground">{item.description}</span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
