"use client";

import * as React from "react";
import type { Order } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { OrderHistoryItem } from "./order-history-item";

const STATES = ["default", "cancelled", "loading"] as const;
type DemoState = (typeof STATES)[number];

const orders: Order[] = [
  {
    id: "o1", orderNumber: "#1042", createdAt: "2026-07-10T14:32:00Z", status: "delivered",
    lines: [{ id: "l1", productId: "p", variantId: "v", title: "Tee", quantity: 2, unitPrice: usd(3500), lineTotal: usd(7000) }],
    cost: { subtotal: usd(7000), total: usd(7000) },
  },
  {
    id: "o2", orderNumber: "#1038", createdAt: "2026-06-28T09:00:00Z", status: "shipped",
    lines: [{ id: "l2", productId: "p2", variantId: "v2", title: "Mug", quantity: 1, unitPrice: usd(1800), lineTotal: usd(1800) }],
    cost: { subtotal: usd(1800), total: usd(1800) },
  },
];

export default function OrderHistoryItemDemo() {
  const [state, setState] = React.useState<DemoState>("default");

  return (
    <div className="flex max-w-lg flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => setState(s)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <ul aria-label="Your orders" className="list-none divide-y divide-border p-0">
        {orders.map((order) => (
          <OrderHistoryItem
            key={order.id}
            order={state === "cancelled" ? { ...order, status: "cancelled" } : order}
            href={`#${order.id}`}
            loading={state === "loading"}
          />
        ))}
      </ul>
    </div>
  );
}
