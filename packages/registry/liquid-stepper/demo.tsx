"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { LiquidStepper } from "./liquid-stepper";

const STATES = ["default", "limit", "disabled", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function LiquidStepperDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [value, setValue] = React.useState(1);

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
              setValue(s === "limit" ? 3 : 1);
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

      <LiquidStepper
        key={state}
        value={value}
        onChange={setValue}
        max={state === "limit" ? 3 : 10}
        disabled={state === "disabled"}
        loading={state === "loading"}
      />
    </div>
  );
}
