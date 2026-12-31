"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { StockIndicator } from "./stock-indicator";

const STATES = ["default", "lowStock", "outOfStock", "backorder", "preorder", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function StockIndicatorDemo() {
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

      <div>
        {state === "default" && <StockIndicator status="in_stock" />}
        {state === "lowStock" && <StockIndicator status="low_stock" quantity={3} />}
        {state === "outOfStock" && <StockIndicator status="out_of_stock" />}
        {state === "backorder" && <StockIndicator status="backorder" expectedDate="2026-08-15T00:00:00Z" />}
        {state === "preorder" && <StockIndicator status="preorder" expectedDate="2026-09-01T00:00:00Z" />}
        {state === "loading" && <StockIndicator loading />}
      </div>
    </div>
  );
}
