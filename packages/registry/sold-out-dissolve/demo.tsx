"use client";

import * as React from "react";
import { tote } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { SoldOutDissolve } from "./sold-out-dissolve";

const STATES = ["default", "soldOut", "notified", "loading"] as const;
type DemoState = (typeof STATES)[number];

const button =
  "min-h-10 rounded-full bg-muted px-4 text-sm font-medium hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function SoldOutDissolveDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [gone, setGone] = React.useState(false);
  const [notified, setNotified] = React.useState(false);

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
              setGone(s === "soldOut" || s === "notified");
              setNotified(s === "notified");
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

      <div className="space-y-4">
        <SoldOutDissolve
          product={tote}
          soldOut={gone}
          notified={notified}
          onNotify={() => setNotified(true)}
          loading={state === "loading"}
        />
        {state !== "loading" ? (
          <button type="button" onClick={() => setGone(!gone)} className={button}>
            {gone ? "Restock it" : "Sell the last one"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
