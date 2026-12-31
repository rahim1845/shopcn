"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { RatingStars } from "./rating-stars";

const STATES = ["default", "linked", "zero", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function RatingStarsDemo() {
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

      <div className="text-base">
        {state === "default" && <RatingStars rating={{ average: 4.6, count: 128 }} showAverage />}
        {state === "linked" && <RatingStars rating={{ average: 3.5, count: 42 }} href="#reviews" />}
        {state === "zero" && (
          <div className="flex flex-col gap-2">
            <RatingStars rating={{ average: 0, count: 0 }} zeroState="text" />
            <p className="text-xs text-muted-foreground">(default zeroState renders nothing at all)</p>
          </div>
        )}
        {state === "loading" && <RatingStars rating={null} loading />}
      </div>
    </div>
  );
}
