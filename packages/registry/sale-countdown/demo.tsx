"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { SaleCountdown } from "./sale-countdown";

const STATES = ["default", "lastHour", "ended", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function SaleCountdownDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  // A real store passes the fixed time its sale ends.
  const [ends] = React.useState(() => {
    const from = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();
    return { default: from(2 * 24 * 60 + 317), lastHour: from(24), ended: from(-5) };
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

      <SaleCountdown
        endsAt={ends[state === "lastHour" || state === "ended" ? state : "default"]}
        loading={state === "loading"}
      />
    </div>
  );
}
