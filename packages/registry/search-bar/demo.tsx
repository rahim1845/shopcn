"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { SearchBar } from "./search-bar";

const STATES = ["default", "searching", "disabled", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function SearchBarDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [lastQuery, setLastQuery] = React.useState("—");

  return (
    <div className="flex max-w-md flex-col gap-6">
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

      <SearchBar
        key={state}
        searching={state === "searching"}
        disabled={state === "disabled"}
        loading={state === "loading"}
        onSearch={setLastQuery}
      />
      <p className="font-mono text-xs text-muted-foreground">onSearch → {lastQuery}</p>
    </div>
  );
}
