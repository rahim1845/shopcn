"use client";

import * as React from "react";
import { bottle, cap, socks, tee, tote } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { SwipeStack } from "./swipe-stack";

const STATES = ["default", "empty", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function SwipeStackDemo() {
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

      <SwipeStack key={state} label="Picked for you" products={state === "empty" ? [] : [tote, tee, bottle, cap, socks]} loading={state === "loading"} />
    </div>
  );
}
