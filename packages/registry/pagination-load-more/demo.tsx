"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { PaginationLoadMore } from "./pagination-load-more";

const STATES = ["default", "complete", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function PaginationLoadMoreDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [shown, setShown] = React.useState(12);
  const [busy, setBusy] = React.useState(false);

  const loadMore = async () => {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    setShown((n) => Math.min(n + 12, 48));
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setShown(s === "complete" ? 48 : 12); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <PaginationLoadMore
        shownCount={shown}
        totalCount={48}
        loadingMore={busy}
        loading={state === "loading"}
        onLoadMore={loadMore}
      />
    </div>
  );
}
