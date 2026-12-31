"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { CategoryCard } from "./category-card";

const STATES = ["default", "noImage", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function CategoryCardDemo() {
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

      <div className="max-w-56">
        <CategoryCard
          label="Apparel"
          href="#apparel"
          image={state === "noImage" ? undefined : { src: "/img/tee.webp", alt: "" }}
          productCount={24}
          loading={state === "loading"}
        />
      </div>
    </div>
  );
}
