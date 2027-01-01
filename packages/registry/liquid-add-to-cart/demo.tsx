"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { LiquidAddToCart } from "./liquid-add-to-cart";

const STATES = ["default", "inCart", "error", "soldOut", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function LiquidAddToCartDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [count, setCount] = React.useState(0);

  const add = () =>
    new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (state === "error") return reject(new Error("offline"));
        setCount((n) => n + 1);
        resolve();
      }, 450);
    });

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
              setCount(s === "inCart" ? 2 : 0);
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

      <LiquidAddToCart
        key={state}
        count={count}
        onAdd={add}
        cartHref="/cart"
        soldOut={state === "soldOut"}
        loading={state === "loading"}
      />
    </div>
  );
}
