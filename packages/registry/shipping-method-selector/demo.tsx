"use client";

import * as React from "react";
import type { ShippingMethod } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ShippingMethodSelector } from "./shipping-method-selector";

const STATES = ["default", "awaitingAddress", "loading"] as const;
type DemoState = (typeof STATES)[number];

const methods: ShippingMethod[] = [
  { id: "standard", label: "Standard", price: usd(0), estimatedDelivery: "4–6 business days" },
  { id: "express", label: "Express", price: usd(1500), estimatedDelivery: "1–2 business days" },
  { id: "pickup", label: "Store pickup", price: usd(0), estimatedDelivery: "Ready in 2 hours", description: "Field Supply, 12 Marina Walk" },
];

export default function ShippingMethodSelectorDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [selected, setSelected] = React.useState<string | null>("standard");

  return (
    <div className="flex max-w-md flex-col gap-6">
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

      <ShippingMethodSelector
        methods={state === "awaitingAddress" ? [] : methods}
        selectedId={selected}
        onSelect={setSelected}
        loading={state === "loading"}
      />
    </div>
  );
}
