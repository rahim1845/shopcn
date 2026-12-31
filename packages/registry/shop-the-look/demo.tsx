"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { cap, mug, tee, tote } from "@/lib/fixtures";
import { ShopTheLook } from "./shop-the-look";

const STATES = ["default", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function ShopTheLookDemo() {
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

      <ShopTheLook
        key={state}
        image={{ src: "/img/look.webp", alt: "Black tee and a rust cap on a peg rail, with a canvas tote and a stoneware mug on the bench below" }}
        items={[
          { product: tee, x: 29, y: 34 },
          { product: cap, x: 76, y: 14 },
          { product: tote, x: 76, y: 61 },
          { product: { ...mug, title: "Stoneware Mug" }, x: 53, y: 69 },
        ]}
        loading={state === "loading"}
      />
    </div>
  );
}
