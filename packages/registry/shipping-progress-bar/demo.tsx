"use client";

import * as React from "react";
import { usd } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ShippingProgressBar } from "./shipping-progress-bar";

const STATES = ["default", "reached", "empty", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function ShippingProgressBarDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [subtotal, setSubtotal] = React.useState(6300);

  const amount = state === "reached" ? 8000 : state === "empty" ? 0 : subtotal;

  return (
    <div className="flex max-w-sm flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setSubtotal(6300); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <ShippingProgressBar
        subtotal={usd(amount)}
        threshold={usd(7500)}
        loading={state === "loading"}
      />
      {state === "default" ? (
        <button
          onClick={() => setSubtotal((n) => n + 800)}
          className="w-fit rounded-md border border-input px-3 py-1.5 text-sm hover:bg-muted"
        >
          Add $8.00 to the cart (cross the threshold to hear the announcement)
        </button>
      ) : null}
    </div>
  );
}
