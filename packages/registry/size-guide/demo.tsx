"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { SizeGuide } from "./size-guide";
import type { SizeRow } from "./size-guide";

const STATES = ["default", "loading", "empty"] as const;
type DemoState = (typeof STATES)[number];

const ROWS: SizeRow[] = [
  { size: "S", values: [[88, 94], [73, 79], 69] },
  { size: "M", values: [[95, 101], [80, 86], 72] },
  { size: "L", values: [[102, 109], [87, 94], 75] },
  { size: "XL", values: [[110, 117], [95, 103], 78] },
];

export default function SizeGuideDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [size, setSize] = React.useState("M");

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

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-6">
          <p className="text-sm">
            <span className="font-medium">Size</span> <span className="text-muted-foreground">{size}</span>
          </p>
          <SizeGuide
            measurements={["Chest", "Waist", "Length"]}
            rows={state === "empty" ? [] : ROWS}
            selectedSize={size}
            onSelectSize={setSize}
            howToMeasure={[
              "Chest: around the fullest part, tape level under your arms.",
              "Waist: around the narrowest part, tape loose.",
            ]}
            loading={state === "loading"}
          />
        </div>
        <div className="flex gap-2">
          {ROWS.map((row) => (
            <button
              key={row.size}
              type="button"
              aria-pressed={size === row.size}
              onClick={() => setSize(row.size)}
              className="h-10 min-w-12 rounded-md border border-input px-3 text-sm font-medium aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {row.size}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
