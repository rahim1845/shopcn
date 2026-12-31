"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { SlideToConfirm } from "./slide-to-confirm";

const STATES = ["default", "busy", "error", "disabled", "loading"] as const;
type DemoState = (typeof STATES)[number];

const RESULTS: Partial<Record<DemoState, () => Promise<void>>> = {
  default: () => new Promise((resolve) => setTimeout(resolve, 900)),
  busy: () => new Promise(() => {}),
  error: () => new Promise((_, reject) => setTimeout(() => reject(new Error("declined")), 500)),
};

export default function SlideToConfirmDemo() {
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

      <SlideToConfirm
        key={state}
        onConfirm={RESULTS[state]}
        disabled={state === "disabled"}
        loading={state === "loading"}
        labels={{ idle: "Slide to pay $35.00", busy: "Placing your order…", success: "Order placed" }}
      />
    </div>
  );
}
