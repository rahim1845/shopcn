"use client";

/**
 * order-review-block — check-your-answers before place-order.
 * Contract in ./context.json.
 */

import type * as React from "react";
import type { Address } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  heading: "Review your order",
  edit: (label: string) => `Edit ${label.toLowerCase()}`,
};

export interface ReviewRow {
  id: string;
  label: string;
  value: React.ReactNode;
  /** Link back to the step (wins over onEdit). */
  editHref?: string;
  onEdit?: (rowId: string) => void;
}

export interface OrderReviewBlockProps extends React.ComponentPropsWithoutRef<"section"> {
  rows: ReviewRow[];
  showHeading?: boolean;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

/** Renders the shared Address type as readable stacked lines. */
export function formatAddress(address: Address): React.ReactNode {
  const cityLine = [address.city, address.region, address.postalCode]
    .filter(Boolean)
    .join(", ");
  const lines = [
    address.name ?? [address.firstName, address.lastName].filter(Boolean).join(" "),
    address.company,
    address.line1,
    address.line2,
    cityLine,
    address.countryCode,
    address.phone,
  ].filter((line) => line && line !== "");
  return (
    <address className="text-sm not-italic leading-relaxed">
      {lines.map((line, index) => (
        <span key={index} className="block">
          {line}
        </span>
      ))}
    </address>
  );
}

export function OrderReviewBlock({
  rows,
  showHeading = true,
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: OrderReviewBlockProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <section aria-label={labels.heading} aria-busy="true" className={cn("space-y-4", className)} {...rest}>
        {[0, 1, 2].map((i) => (
          <div key={i} aria-hidden="true" className="flex justify-between gap-4">
            <div className="h-4 w-28 animate-pulse rounded bg-muted" />
            <div className="h-4 w-40 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </section>
    );
  }

  if (rows.length === 0) return null;

  return (
    <section aria-label={labels.heading} className={cn("space-y-4", className)} {...rest}>
      {showHeading ? (
        <h2 className="text-lg font-semibold tracking-tight">{labels.heading}</h2>
      ) : null}
      <dl className="divide-y divide-border">
        {rows.map((row) => (
          <div key={row.id} className="grid grid-cols-[8rem_1fr_auto] gap-3 py-3">
            <dt className="text-sm text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 text-sm">{row.value}</dd>
            <dd className="text-end">
              {row.editHref ? (
                <a
                  href={row.editHref}
                  className="text-sm underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                  <span aria-hidden="true">Edit</span>
                  <span className="sr-only">{labels.edit(row.label)}</span>
                </a>
              ) : row.onEdit ? (
                <button
                  type="button"
                  onClick={() => row.onEdit?.(row.id)}
                  className="text-sm underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                  <span aria-hidden="true">Edit</span>
                  <span className="sr-only">{labels.edit(row.label)}</span>
                </button>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
