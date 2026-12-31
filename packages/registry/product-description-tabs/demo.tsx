"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ProductDescriptionTabs } from "./product-description-tabs";

const STATES = ["default", "single", "loading"] as const;
type DemoState = (typeof STATES)[number];

const sections = [
  { id: "description", label: "Description", content: <p>Boxy fit, garment-dyed in small batches. Pre-shrunk and enzyme-washed for softness.</p> },
  { id: "details", label: "Details", content: <p>240gsm organic cotton. Ribbed collar. Milled and sewn in Portugal.</p> },
  { id: "shipping", label: "Shipping & Returns", content: <p>Free shipping over $75. 30-day returns, no questions asked.</p> },
];

export default function ProductDescriptionTabsDemo() {
  const [state, setState] = React.useState<DemoState>("default");

  return (
    <div className="flex max-w-lg flex-col gap-6">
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

      <ProductDescriptionTabs
        key={state}
        sections={state === "single" ? [sections[0]!] : sections}
        loading={state === "loading"}
      />
    </div>
  );
}
