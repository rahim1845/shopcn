"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { PriceRangeSlider } from "./price-range-slider";
import type { PriceBounds } from "./price-range-slider";

const STATES = ["default", "narrowed", "noHistogram", "loading"] as const;
type DemoState = (typeof STATES)[number];

const MIN = 1000;
const MAX = 17000;
const HISTOGRAM = [3, 7, 12, 16, 14, 9, 11, 6, 4, 5, 2, 1, 3, 2, 0, 1];

function countWithin([low, high]: PriceBounds) {
  const slice = (MAX - MIN) / HISTOGRAM.length;
  return HISTOGRAM.reduce((sum, count, i) => {
    const middle = MIN + slice * (i + 0.5);
    return middle >= low && middle <= high ? sum + count : sum;
  }, 0);
}

export default function PriceRangeSliderDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [value, setValue] = React.useState<PriceBounds>([MIN, MAX]);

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
              setValue(s === "default" ? [MIN, MAX] : [3000, 9000]);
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

      <PriceRangeSlider
        key={state}
        min={MIN}
        max={MAX}
        value={value}
        onChange={setValue}
        histogram={state === "noHistogram" ? undefined : HISTOGRAM}
        resultCount={countWithin(value)}
        loading={state === "loading"}
      />
    </div>
  );
}
