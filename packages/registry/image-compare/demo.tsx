"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { tee } from "@/lib/fixtures";
import { ImageCompare } from "./image-compare";

const STATES = ["default", "edge", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function ImageCompareDemo() {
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

      <ImageCompare
        key={state}
        before={tee.images[0]!}
        after={tee.images[1]!}
        labels={{ before: "Black", after: "Sand", slider: "Compare the black and sand tee" }}
        imageAspect="1 / 1"
        defaultPosition={state === "edge" ? 12 : 50}
        loading={state === "loading"}
      />
    </div>
  );
}
