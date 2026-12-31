"use client";

import * as React from "react";
import { tee } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { AddToCartButton } from "./add-to-cart-button";

const STATES = ["default", "disabled", "outOfStock", "busy", "error", "loading"] as const;
type DemoState = (typeof STATES)[number];

const available = tee.variants[1]!; // Black / M
const oos = tee.variants.find((v) => !v.availableForSale)!;

export default function AddToCartButtonDemo() {
  const [state, setState] = React.useState<DemoState>("default");

  const onAdd = () =>
    new Promise<void>((resolve, reject) =>
      setTimeout(state === "error" ? () => reject(new Error("demo")) : resolve, state === "busy" ? 60000 : 600)
    );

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
              state === s
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <AddToCartButton
        key={state}
        variant={state === "disabled" ? null : state === "outOfStock" ? oos : available}
        loading={state === "loading"}
        onAdd={onAdd}
      />
      {state === "busy" ? (
        <p className="text-xs text-muted-foreground">Click it — the demo add hangs so you can inspect the busy state.</p>
      ) : null}
      {state === "error" ? (
        <p className="text-xs text-muted-foreground">Click it — the demo add rejects to show the error state.</p>
      ) : null}
    </div>
  );
}
