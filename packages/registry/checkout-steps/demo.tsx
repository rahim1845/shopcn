"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { CheckoutSteps } from "./checkout-steps";

const STATES = ["default", "firstStep", "lastStep", "loading"] as const;
type DemoState = (typeof STATES)[number];

const steps = [
  { id: "info", label: "Information" },
  { id: "shipping", label: "Shipping" },
  { id: "payment", label: "Payment" },
  { id: "review", label: "Review" },
];

export default function CheckoutStepsDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [current, setCurrent] = React.useState("shipping");

  const currentStepId =
    state === "firstStep" ? "info" : state === "lastStep" ? "review" : current;

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setCurrent("shipping"); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <CheckoutSteps
        steps={steps}
        currentStepId={currentStepId}
        onNavigate={setCurrent}
        loading={state === "loading"}
      />
      {state === "default" ? (
        <p className="text-xs text-muted-foreground">Completed steps are clickable — try going back.</p>
      ) : null}
    </div>
  );
}
