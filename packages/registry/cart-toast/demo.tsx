"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { tee, usd } from "@/lib/fixtures";
import { CartToast } from "./cart-toast";
import type { CartToastItem } from "./cart-toast";

const STATES = ["default", "noUndo", "loading"] as const;
type DemoState = (typeof STATES)[number];

const ITEM: CartToastItem = {
  id: "add-0",
  title: tee.title,
  detail: "Black / M",
  image: tee.images[0],
  price: usd(3500),
};

export default function CartToastDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [item, setItem] = React.useState<CartToastItem | null>(ITEM);
  const added = React.useRef(0);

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
              setItem({ ...ITEM, id: s });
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

      <div className="space-y-3">
        <CartToast
          item={item}
          onDismiss={() => setItem(null)}
          onUndo={state === "noUndo" ? undefined : () => setItem(null)}
          loading={state === "loading"}
          // In a store it sits in the corner of the window. Here it stays put.
          className="static min-h-34 sm:w-full"
        />
        <button
          type="button"
          onClick={() => setItem({ ...ITEM, id: `add-${(added.current += 1)}` })}
          className="h-10 w-full rounded-md border border-input text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Add to cart
        </button>
      </div>
    </div>
  );
}
