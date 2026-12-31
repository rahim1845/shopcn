"use client";

import * as React from "react";
import { tee } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { AddToCartButton } from "@/registry/add-to-cart-button/add-to-cart-button";
import { BuyNowButton } from "./buy-now-button";

const STATES = ["default", "disabled", "outOfStock", "error", "loading"] as const;
type DemoState = (typeof STATES)[number];

const available = tee.variants[1]!;
const oos = tee.variants.find((v) => !v.availableForSale)!;

export default function BuyNowButtonDemo() {
  const [state, setState] = React.useState<DemoState>("default");

  const variant = state === "disabled" ? null : state === "outOfStock" ? oos : available;

  return (
    <div className="flex max-w-72 flex-col gap-6">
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

      {/* shown in its natural habitat: secondary to add-to-cart */}
      <div className="flex flex-col gap-2">
        <AddToCartButton variant={variant} loading={state === "loading"} onAdd={async () => {}} />
        <BuyNowButton
          key={state}
          variant={variant}
          loading={state === "loading"}
          onBuyNow={() =>
            new Promise((resolve, reject) =>
              setTimeout(state === "error" ? () => reject(new Error("demo")) : resolve, 600)
            )
          }
        />
      </div>
    </div>
  );
}
