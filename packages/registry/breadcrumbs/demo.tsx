"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "./breadcrumbs";

const STATES = ["default", "deep", "single", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function BreadcrumbsDemo() {
  const [state, setState] = React.useState<DemoState>("default");

  const items =
    state === "deep"
      ? [
          { label: "Home", href: "#" },
          { label: "Apparel", href: "#" },
          { label: "Tops", href: "#" },
          { label: "Tees", href: "#" },
          { label: "Heavyweight Organic Tee" },
        ]
      : state === "single"
        ? [{ label: "Home" }]
        : [
            { label: "Home", href: "#" },
            { label: "Apparel", href: "#" },
            { label: "Heavyweight Organic Tee" },
          ];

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

      <Breadcrumbs items={items} loading={state === "loading"} />
    </div>
  );
}
