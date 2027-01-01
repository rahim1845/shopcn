"use client";

import * as React from "react";
import { usd } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { LiquidShippingBar } from "./liquid-shipping-bar";

const STATES = ["default", "almost", "unlocked", "loading"] as const;
type DemoState = (typeof STATES)[number];

const START: Record<DemoState, number> = { default: 2400, almost: 6800, unlocked: 7500, loading: 0 };

const button =
  "min-h-10 rounded-full bg-muted px-4 text-sm font-medium hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function LiquidShippingBarDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [subtotal, setSubtotal] = React.useState(START.default);

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => {
              setState(s);
              setSubtotal(START[s]);
            }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        <LiquidShippingBar subtotal={usd(subtotal)} threshold={usd(7500)} loading={state === "loading"} />
        {state !== "loading" ? (
          <div className="flex gap-2">
            <button type="button" onClick={() => setSubtotal((n) => Math.min(9000, n + 1600))} className={button}>
              Add $16 socks
            </button>
            <button type="button" onClick={() => setSubtotal((n) => Math.max(0, n - 1600))} className={button}>
              Remove
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
