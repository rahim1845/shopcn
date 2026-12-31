"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { SortDropdown } from "./sort-dropdown";

const STATES = ["default", "disabled", "loading"] as const;
type DemoState = (typeof STATES)[number];

const options = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Top rated" },
];

export default function SortDropdownDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [value, setValue] = React.useState("featured");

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

      <SortDropdown
        options={options}
        value={value}
        onChange={setValue}
        disabled={state === "disabled"}
        loading={state === "loading"}
      />
      <p className="font-mono text-xs text-muted-foreground">value → {value}</p>
    </div>
  );
}
