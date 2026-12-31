/**
 * product-badge — merchandising chip. Contract in ./context.json.
 * Static, server-component friendly.
 */

import type * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badge = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      intent: {
        neutral: "bg-muted text-foreground",
        sale: "bg-price-sale text-destructive-foreground",
        success: "bg-success text-success-foreground",
        warning: "bg-warning text-warning-foreground",
      },
    },
    defaultVariants: { intent: "neutral" },
  }
);

export interface ProductBadgeProps extends React.ComponentPropsWithoutRef<"span"> {
  intent?: "neutral" | "sale" | "success" | "warning";
  loading?: boolean;
}

export function ProductBadge({
  intent = "neutral",
  loading = false,
  className,
  children,
  ...rest
}: ProductBadgeProps) {
  if (loading) {
    return (
      <span
        aria-hidden="true"
        className={cn("inline-block h-5 w-12 animate-pulse rounded-md bg-muted", className)}
      />
    );
  }
  // Meaning travels as text: an empty badge is a colored dot — render nothing.
  if (children === null || children === undefined || children === "") return null;
  return (
    <span className={cn(badge({ intent }), className)} {...rest}>
      {children}
    </span>
  );
}
