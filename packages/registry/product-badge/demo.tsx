"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ProductBadge } from "./product-badge";

const STATES = ["default", "sale", "success", "warning", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function ProductBadgeDemo() {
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

      <div className="flex items-center gap-2">
        {state === "default" && <ProductBadge>New</ProductBadge>}
        {state === "sale" && <ProductBadge intent="sale">-30%</ProductBadge>}
        {state === "success" && <ProductBadge intent="success">Back in stock</ProductBadge>}
        {state === "warning" && <ProductBadge intent="warning">Low stock</ProductBadge>}
        {state === "loading" && <ProductBadge loading>New</ProductBadge>}
      </div>
    </div>
  );
}
