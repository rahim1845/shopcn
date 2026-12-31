"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { WishlistToggle } from "./wishlist-toggle";

const STATES = ["default", "saved", "failure", "disabled", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function WishlistToggleDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [saved, setSaved] = React.useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setSaved(s === "saved"); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <WishlistToggle
        productTitle="Heavyweight Organic Tee"
        saved={saved}
        onToggle={setSaved}
        showLabel
        disabled={state === "disabled"}
        loading={state === "loading"}
        failureMessage={state === "failure" ? "Couldn't save. Try again." : null}
      />
    </div>
  );
}
