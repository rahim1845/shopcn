"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { tee } from "@/lib/fixtures";
import { ReviewForm } from "./review-form";

const STATES = ["default", "busy", "error", "loading"] as const;
type DemoState = (typeof STATES)[number];

const RESULTS: Partial<Record<DemoState, () => Promise<void>>> = {
  default: () => new Promise((resolve) => setTimeout(resolve, 700)),
  busy: () => new Promise(() => {}),
  error: () => new Promise((_, reject) => setTimeout(() => reject(new Error("offline")), 400)),
};

export default function ReviewFormDemo() {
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

      <ReviewForm
        key={state}
        productTitle={tee.title}
        defaultRating={state === "busy" || state === "error" ? 4 : 0}
        defaultName={state === "busy" || state === "error" ? "Sam R." : ""}
        minLength={10}
        onSubmit={RESULTS[state]}
        loading={state === "loading"}
      />
    </div>
  );
}
