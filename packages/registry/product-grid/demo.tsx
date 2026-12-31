"use client";

import * as React from "react";
import { giftCard, mug, tee } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ProductGrid } from "./product-grid";

const STATES = ["default", "empty", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function ProductGridDemo() {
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

      <ProductGrid
        products={state === "default" ? [tee, mug, giftCard] : []}
        totalCount={state === "default" ? 3 : undefined}
        loading={state === "loading"}
        skeletonCount={3}
        emptyAction={
          <button className="rounded-md border border-input px-3 py-1.5 text-sm hover:bg-muted">
            Clear filters
          </button>
        }
      />
    </div>
  );
}
