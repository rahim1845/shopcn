"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { usd } from "@/lib/fixtures";
import { DeliveryEstimate } from "./delivery-estimate";

const STATES = ["default", "cutoff", "error", "unavailable", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function DeliveryEstimateDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [place, setPlace] = React.useState("10001");
  // A real store sends these from its shipping rules.
  const [days] = React.useState(() => {
    const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
    return { from: inDays(3), to: inDays(5), cutoff: new Date(Date.now() + 134 * 60_000).toISOString() };
  });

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

      <DeliveryEstimate
        key={state}
        from={state === "unavailable" ? undefined : days.from}
        to={state === "cutoff" ? undefined : days.to}
        cutoff={state === "cutoff" ? days.cutoff : undefined}
        cost={usd(0)}
        destination={place}
        onDestinationChange={async (code) => {
          await new Promise((resolve) => setTimeout(resolve, 500));
          if (state === "error") throw new Error("offline");
          setPlace(code);
        }}
        loading={state === "loading"}
      />
    </div>
  );
}
