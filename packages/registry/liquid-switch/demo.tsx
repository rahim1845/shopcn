"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { LiquidSwitch } from "./liquid-switch";

const STATES = ["default", "disabledOption", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function LiquidSwitchDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [value, setValue] = React.useState("delivery");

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
              setValue("delivery");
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

      <LiquidSwitch
        label="How do you want it?"
        showLabel
        value={value}
        onChange={setValue}
        loading={state === "loading"}
        options={[
          { value: "delivery", label: "Delivery" },
          { value: "pickup", label: "Pickup" },
          { value: "locker", label: "Locker", disabled: state === "disabledOption" },
        ]}
      />
    </div>
  );
}
