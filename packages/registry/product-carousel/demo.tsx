"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { bottle, cap, mug, socks, tee, tote } from "@/lib/fixtures";
import { ProductCarousel } from "./product-carousel";

const STATES = ["default", "fits", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function ProductCarouselDemo() {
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

      <ProductCarousel
        key={state}
        title="Goes well with this"
        products={state === "fits" ? [tee, tote] : [tee, tote, cap, bottle, socks, mug]}
        viewAllHref="/products"
        itemWidth="9.5rem"
        loading={state === "loading"}
      />
    </div>
  );
}
