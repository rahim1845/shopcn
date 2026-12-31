"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { FilterPanel } from "./filter-panel";
import type { FilterSelection } from "./filter-panel";

const STATES = ["default", "filtered", "loading"] as const;
type DemoState = (typeof STATES)[number];

const groups = [
  {
    id: "color",
    label: "Color",
    options: [
      { value: "moss", label: "Moss", count: 12 },
      { value: "sand", label: "Sand", count: 8 },
      { value: "clay", label: "Clay", count: 0 },
    ],
  },
  {
    id: "size",
    label: "Size",
    options: [
      { value: "s", label: "S", count: 10 },
      { value: "m", label: "M", count: 15 },
      { value: "l", label: "L", count: 6 },
    ],
  },
];

export default function FilterPanelDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [selected, setSelected] = React.useState<FilterSelection>({});

  return (
    <div className="flex max-w-xs flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setSelected(s === "filtered" ? { color: ["moss"], size: ["m"] } : {}); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <FilterPanel
        groups={groups}
        selected={selected}
        onChange={setSelected}
        loading={state === "loading"}
      />
      <p className="border-t pt-3 font-mono text-xs text-muted-foreground">
        selected → {JSON.stringify(selected)}
      </p>
    </div>
  );
}
