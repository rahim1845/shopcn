/**
 * order-history-item — account order row. Contract in ./context.json.
 * Static; server-component friendly.
 */

import type * as React from "react";
import type { Order, OrderStatus } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  view: (number: string) => `View order ${number}`,
  items: (n: number) => `${n} item${n === 1 ? "" : "s"}`,
  status: {
    pending: "Pending",
    processing: "Processing",
    shipped: "Shipped",
    out_for_delivery: "Out for delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
    returned: "Returned",
    refunded: "Refunded",
  } as Record<OrderStatus, string>,
};

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "bg-muted text-foreground",
  processing: "bg-muted text-foreground",
  shipped: "bg-muted text-foreground",
  out_for_delivery: "bg-muted text-foreground",
  delivered: "bg-success text-success-foreground",
  cancelled: "bg-muted text-muted-foreground",
  returned: "bg-muted text-muted-foreground",
  refunded: "bg-muted text-muted-foreground",
};

export interface OrderHistoryItemProps extends React.ComponentPropsWithoutRef<"li"> {
  order: Order;
  href: string;
  loading?: boolean;
  /** BCP-47 locale. Defaults to en-US so server and browser render the same text. */
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function OrderHistoryItem({
  order,
  href,
  loading = false,
  locale = "en-US",
  labels: labelOverrides,
  className,
  ...rest
}: OrderHistoryItemProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides, status: { ...DEFAULT_LABELS.status, ...labelOverrides?.status } };

  if (loading) {
    return (
      <li aria-hidden="true" className={cn("flex items-center justify-between gap-4 py-4", className)} {...rest}>
        <div className="space-y-2">
          <div className="h-4 w-24 animate-pulse rounded bg-muted" />
          <div className="h-3 w-32 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-4 w-16 animate-pulse rounded bg-muted" />
      </li>
    );
  }

  const itemCount = order.lines.reduce((sum, line) => sum + line.quantity, 0);
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });

  return (
    <li className={cn("relative", className)} {...rest}>
      <article className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-4">
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-sm font-medium">
            <a
              href={href}
              className="focus-visible:outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              <span aria-hidden="true">{order.orderNumber}</span>
              <span className="sr-only">{labels.view(order.orderNumber)}</span>
            </a>
          </h3>
          <p className="text-xs text-muted-foreground">
            {Number.isNaN(Date.parse(order.createdAt)) ? null : (
              <>
                <time dateTime={order.createdAt}>{dateFormat.format(new Date(order.createdAt))}</time>
                {" · "}
              </>
            )}
            {labels.items(itemCount)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", STATUS_STYLE[order.status])}>
            {labels.status[order.status]}
          </span>
          <Price value={order.cost.total} locale={locale} className="text-sm font-semibold" />
        </div>
      </article>
    </li>
  );
}
