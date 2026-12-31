"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { cap, socks, tee, tote } from "@/lib/fixtures";
import { BundleBuilder } from "./bundle-builder";

const STATES = ["default", "partial", "soldOut", "busy", "error", "loading"] as const;
type DemoState = (typeof STATES)[number];

const RESULTS: Partial<Record<DemoState, () => Promise<void>>> = {
  default: () => new Promise((resolve) => setTimeout(resolve, 700)),
  busy: () => new Promise(() => {}),
  error: () => new Promise((_, reject) => setTimeout(() => reject(new Error("offline")), 400)),
};

export default function BundleBuilderDemo() {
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

      <BundleBuilder
        key={state}
        items={[
          { product: tee, variant: tee.variants[0]!, required: true },
          { product: tote, variant: tote.variants[0]!, defaultSelected: state !== "partial" },
          state === "soldOut"
            ? { product: cap, variant: { ...cap.variants[0]!, availableForSale: false } }
            : { product: socks, variant: socks.variants[0]! },
        ]}
        discount={{ minItems: 3, percent: 10 }}
        onAdd={RESULTS[state] ?? RESULTS.default}
        loading={state === "loading"}
      />
    </div>
  );
}
