"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { TrustBadges } from "./trust-badges";

const STATES = ["default", "stacked", "loading"] as const;
type DemoState = (typeof STATES)[number];

const items = [
  { id: "returns", label: "30-day returns", description: "No questions asked" },
  { id: "shipping", label: "Free shipping over $75" },
  { id: "warranty", label: "2-year warranty", description: "Registered automatically" },
];

export default function TrustBadgesDemo() {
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

      <TrustBadges
        items={items}
        orientation={state === "stacked" ? "stacked" : "row"}
        loading={state === "loading"}
      />
    </div>
  );
}
