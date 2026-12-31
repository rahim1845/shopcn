"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { QuantityStepper } from "./quantity-stepper";

const STATES = ["default", "atMax", "disabled", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function QuantityStepperDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [value, setValue] = React.useState(2);

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setValue(s === "atMax" ? 3 : 2); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <QuantityStepper
        value={value}
        onChange={setValue}
        min={1}
        max={state === "atMax" ? 3 : 9}
        disabled={state === "disabled"}
        loading={state === "loading"}
      />
      <p className="font-mono text-xs text-muted-foreground">value → {value}{state === "atMax" ? " (max 3 — stock ceiling)" : ""}</p>
    </div>
  );
}
