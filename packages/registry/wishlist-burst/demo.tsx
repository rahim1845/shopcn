"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { WishlistBurst } from "./wishlist-burst";

const STATES = ["default", "saved", "withCount", "error", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function WishlistBurstDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [saved, setSaved] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  const toggle = (next: boolean) => {
    setSaved(next);
    setFailed(false);
    if (state !== "error") return;
    setTimeout(() => {
      setSaved(!next);
      setFailed(true);
    }, 700);
  };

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
              setSaved(s === "saved");
              setFailed(false);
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

      <WishlistBurst
        productTitle="Waxed Canvas Tote"
        saved={saved}
        onToggle={toggle}
        count={state === "withCount" ? 1284 + Number(saved) : undefined}
        failureMessage={failed ? "Couldn't save it. Try again." : null}
        loading={state === "loading"}
      />
    </div>
  );
}
