"use client";

import * as React from "react";
import type { CostBreakdown } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { OrderSummary } from "./order-summary";

const STATES = ["default", "complete", "discounted", "loading"] as const;
type DemoState = (typeof STATES)[number];

const COSTS: Record<Exclude<DemoState, "loading">, CostBreakdown> = {
  default: { subtotal: usd(8800), total: usd(8800) },
  complete: { subtotal: usd(8800), shipping: usd(500), tax: usd(704), total: usd(10004) },
  discounted: {
    subtotal: usd(8800),
    discounts: [
      { code: "SUMMER10", label: "Summer sale", amount: usd(880) },
      { label: "Loyalty reward", amount: usd(200) },
    ],
    total: usd(7720),
  },
};

export default function OrderSummaryDemo() {
  const [state, setState] = React.useState<DemoState>("default");

  return (
    <div className="flex max-w-sm flex-col gap-6">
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

      <OrderSummary
        cost={state === "loading" ? COSTS.default : COSTS[state]}
        loading={state === "loading"}
        showHeading
      />
    </div>
  );
}
