"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { BrandMarquee } from "./brand-marquee";

const STATES = ["default", "links", "loading"] as const;
type DemoState = (typeof STATES)[number];

const NAMES = ["Fieldwork", "Norrland", "Oak & Iron", "Common Thread", "Halden", "Saltmarsh", "Everyday Goods"];

export default function BrandMarqueeDemo() {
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

      <BrandMarquee
        label="Brands we carry"
        brands={NAMES.map((name) => ({ name, href: state === "links" ? "/brands" : undefined }))}
        loading={state === "loading"}
      />
    </div>
  );
}
