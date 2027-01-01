"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { OrderCelebration } from "./order-celebration";

const STATES = ["default", "seenBefore", "loading"] as const;
type DemoState = (typeof STATES)[number];

const button =
  "min-h-10 rounded-full bg-muted px-4 text-sm font-medium hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function OrderCelebrationDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [run, setRun] = React.useState(0);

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

      <OrderCelebration
        key={`${state}-${run}`}
        orderNumber="#10482"
        message="We sent a receipt to your email. You'll hear from us again when it ships."
        celebrate={state !== "seenBefore"}
        loading={state === "loading"}
      >
        <a href="/orders/10482" className="inline-flex min-h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
          View order
        </a>
        {state === "default" ? (
          <button type="button" onClick={() => setRun(run + 1)} className={button}>
            Play again
          </button>
        ) : null}
      </OrderCelebration>
    </div>
  );
}
