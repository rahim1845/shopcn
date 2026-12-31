"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { AnnouncementBar } from "./announcement-bar";

const STATES = ["default", "withLink", "sale", "dismissible", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function AnnouncementBarDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [dismissed, setDismissed] = React.useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setDismissed(false); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-md">
        {dismissed ? (
          <p className="p-2 text-xs text-muted-foreground">Dismissed — the store persists this choice.</p>
        ) : (
          <AnnouncementBar
            message={state === "sale" ? "Summer sale: up to 30% off." : "Free shipping on orders over $75."}
            intent={state === "sale" ? "sale" : "neutral"}
            href={state === "withLink" || state === "sale" ? "#sale" : undefined}
            linkLabel={state === "withLink" || state === "sale" ? "Shop now" : undefined}
            onDismiss={state === "dismissible" ? () => setDismissed(true) : undefined}
            loading={state === "loading"}
          />
        )}
      </div>
    </div>
  );
}
