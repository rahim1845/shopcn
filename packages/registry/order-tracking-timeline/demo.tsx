"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { OrderTrackingTimeline } from "./order-tracking-timeline";

const STATES = ["default", "withUpcoming", "delivered", "empty", "loading"] as const;
type DemoState = (typeof STATES)[number];

const base = [
  { status: "processing" as const, label: "Order confirmed", timestamp: "2026-07-10T14:32:00Z" },
  { status: "shipped" as const, label: "Package left the warehouse", timestamp: "2026-07-11T09:10:00Z", description: "Handed to carrier" },
];
const delivered = [
  ...base,
  { status: "out_for_delivery" as const, label: "Out for delivery", timestamp: "2026-07-12T08:00:00Z" },
  { status: "delivered" as const, label: "Delivered", timestamp: "2026-07-12T15:41:00Z", description: "Left at the front door" },
];

export default function OrderTrackingTimelineDemo() {
  const [state, setState] = React.useState<DemoState>("default");

  return (
    <div className="flex max-w-md flex-col gap-6">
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

      <OrderTrackingTimeline
        events={state === "empty" ? [] : state === "delivered" ? delivered : base}
        expectedSteps={state === "withUpcoming" ? ["Out for delivery", "Delivered"] : []}
        trackingNumber={state === "empty" ? undefined : "1Z999AA10123456784"}
        trackingUrl={state === "empty" ? undefined : "#carrier"}
        loading={state === "loading"}
      />
    </div>
  );
}
