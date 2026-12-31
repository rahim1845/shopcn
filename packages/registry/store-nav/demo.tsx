"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { SearchBar } from "@/registry/search-bar/search-bar";
import { StoreNav } from "./store-nav";

const STATES = ["default", "cartUpdated", "loading"] as const;
type DemoState = (typeof STATES)[number];

const links = [
  { label: "Apparel", href: "#apparel" },
  { label: "Home goods", href: "#home" },
  { label: "Sale", href: "#sale" },
];

export default function StoreNavDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [count, setCount] = React.useState(1);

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

      <div className="overflow-hidden rounded-lg border border-border">
        <StoreNav
          storeName="Field Supply"
          homeHref="#"
          links={links}
          activeHref="#apparel"
          cartCount={count}
          onCartClick={() => {}}
          loading={state === "loading"}
          searchSlot={<SearchBar className="hidden w-48 lg:flex" labels={{ submit: "Go" }} />}
        />
      </div>
      {state === "cartUpdated" ? (
        <button
          onClick={() => setCount((c) => c + 1)}
          className="w-fit rounded-md border border-input px-3 py-1.5 text-sm hover:bg-muted"
        >
          Add an item (watch the badge + announcement)
        </button>
      ) : null}
    </div>
  );
}
