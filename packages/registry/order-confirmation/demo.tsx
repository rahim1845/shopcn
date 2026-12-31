"use client";

import * as React from "react";
import type { Order } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { OrderConfirmation } from "./order-confirmation";

const STATES = ["default", "minimal", "loading"] as const;
type DemoState = (typeof STATES)[number];

const order: Order = {
  id: "o1",
  orderNumber: "#1042",
  createdAt: "2026-07-10T14:32:00Z",
  status: "processing",
  lines: [
    { id: "l1", productId: "p", variantId: "v", title: "Heavyweight Organic Tee", variantTitle: "Moss / M", quantity: 2, unitPrice: usd(3500), compareAtUnitPrice: usd(4500), lineTotal: usd(7000) },
    { id: "l2", productId: "p2", variantId: "v2", title: "Stoneware Mug", variantTitle: "350ml", quantity: 1, unitPrice: usd(2200), lineTotal: usd(2200) },
  ],
  cost: { subtotal: usd(9200), shipping: usd(500), tax: usd(736), total: usd(10436) },
  shippingAddress: { name: "Rahim Rangrez", line1: "12 Marina Walk", city: "Dubai", countryCode: "AE" },
  shippingMethod: { id: "std", label: "Standard", price: usd(500), estimatedDelivery: "2–4 business days" },
};

export default function OrderConfirmationDemo() {
  const [state, setState] = React.useState<DemoState>("default");

  return (
    <div className="flex flex-col gap-6">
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

      <OrderConfirmation
        headingAs="h2"
        order={state === "minimal" ? { ...order, shippingAddress: undefined, shippingMethod: undefined } : order}
        confirmationEmail={state === "minimal" ? undefined : "rahim@example.com"}
        continueHref="#catalog"
        loading={state === "loading"}
      />
    </div>
  );
}
