"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { tee } from "@/lib/fixtures";
import { StickyBuyBar } from "./sticky-buy-bar";

const STATES = ["default", "hidden", "needsOptions", "outOfStock", "loading"] as const;
type DemoState = (typeof STATES)[number];

const SOLD_OUT = tee.variants.find((v) => !v.availableForSale)!;

export default function StickyBuyBarDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const page = React.useRef<HTMLDivElement>(null);
  const buy = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (page.current) page.current.scrollTop = state === "hidden" ? 0 : page.current.scrollHeight;
  }, [state]);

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

      {/* A small stand-in for a phone. Scroll it to see the bar come and go. */}
      <div className="relative h-96 overflow-hidden rounded-xl border border-border bg-background">
        <div ref={page} tabIndex={0} role="group" aria-label="Example product page" className="h-full overflow-y-auto p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
          <img src={tee.images[0]!.src} alt={tee.images[0]!.alt} className="aspect-[4/3] w-full rounded-md object-cover" />
          <p className="mt-3 font-medium">{tee.title}</p>
          <div ref={buy} tabIndex={-1} className="mt-3 rounded-md border border-dashed border-input p-3 text-center text-sm text-muted-foreground outline-none">
            The page&rsquo;s own buy button
          </div>
          <div aria-hidden="true" className="space-y-3 pb-72 pt-5">
            {[92, 100, 84, 96, 70, 100, 88, 94, 60].map((width, i) => (
              <div key={i} className="h-3 rounded bg-muted" style={{ width: `${width}%` }} />
            ))}
          </div>
        </div>
        <StickyBuyBar
          key={state}
          product={tee}
          variant={state === "needsOptions" ? null : state === "outOfStock" ? SOLD_OUT : tee.variants[1]!}
          watch={buy}
          onAdd={() => new Promise((resolve) => setTimeout(resolve, 600))}
          loading={state === "loading"}
          className="absolute"
        />
      </div>
    </div>
  );
}
