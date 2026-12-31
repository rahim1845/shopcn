"use client";

/**
 * order-confirmation — post-purchase success page. Contract in
 * ./context.json. Pure composition of read-only sub-components.
 */

import type * as React from "react";
import type { Order } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { LineItem } from "@/registry/line-item/line-item";
import { OrderSummary } from "@/registry/order-summary/order-summary";
import { formatAddress, OrderReviewBlock } from "@/registry/order-review-block/order-review-block";
import type { ReviewRow } from "@/registry/order-review-block/order-review-block";

const DEFAULT_LABELS = {
  heading: "Thanks — your order is confirmed.",
  orderNumber: (number: string) => `Order ${number}`,
  emailNote: (email: string) => `A confirmation was sent to ${email}.`,
  items: "Items",
  address: "Shipping address",
  method: "Shipping method",
  continue: "Continue shopping",
};

export interface OrderConfirmationProps extends React.ComponentPropsWithoutRef<"section"> {
  order: Order;
  confirmationEmail?: string;
  continueHref?: string;
  loading?: boolean;
  /** Use "h2" when this sits inside a page that already has a title. */
  headingAs?: "h1" | "h2";
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
  /** Extra content (tracking timeline, support links). */
  children?: React.ReactNode;
}

export function OrderConfirmation({
  order,
  confirmationEmail,
  continueHref = "/",
  loading = false,
  headingAs: Heading = "h1",
  locale,
  labels: labelOverrides,
  className,
  children,
  ...rest
}: OrderConfirmationProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <section aria-busy="true" className={cn("space-y-6", className)} {...rest}>
        <div aria-hidden="true" className="space-y-3">
          <div className="h-7 w-2/3 animate-pulse rounded bg-muted" />
          <div className="h-4 w-40 animate-pulse rounded bg-muted" />
          <div className="h-32 animate-pulse rounded-md bg-muted" />
        </div>
      </section>
    );
  }

  const rows: ReviewRow[] = [];
  if (order.shippingAddress) {
    rows.push({ id: "address", label: labels.address, value: formatAddress(order.shippingAddress) });
  }
  if (order.shippingMethod) {
    rows.push({
      id: "method",
      label: labels.method,
      value: [order.shippingMethod.label, order.shippingMethod.estimatedDelivery]
        .filter(Boolean)
        .join(" — "),
    });
  }

  return (
    <section className={cn("space-y-8", className)} {...rest}>
      <header className="space-y-2">
        <Heading className="text-2xl font-semibold tracking-tight">{labels.heading}</Heading>
        <p className="text-sm">
          <strong>{labels.orderNumber(order.orderNumber)}</strong>
        </p>
        {confirmationEmail ? (
          <p className="text-sm text-muted-foreground">{labels.emailNote(confirmationEmail)}</p>
        ) : null}
      </header>

      {rows.length > 0 ? <OrderReviewBlock rows={rows} showHeading={false} /> : null}

      <div>
        <h2 className="mb-2 text-lg font-semibold tracking-tight">{labels.items}</h2>
        <ul aria-label={labels.items} className="list-none divide-y divide-border p-0">
          {order.lines.map((line) => (
            <LineItem key={line.id} line={line} showLineTotal locale={locale} />
          ))}
        </ul>
      </div>

      <OrderSummary cost={order.cost} locale={locale} showHeading className="max-w-sm" />

      {children}

      <a
        href={continueHref}
        className="inline-block rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {labels.continue}
      </a>
    </section>
  );
}
