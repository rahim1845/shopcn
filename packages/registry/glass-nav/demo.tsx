"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { GlassNav } from "./glass-nav";

const STATES = ["default", "emptyCart", "loading"] as const;
type DemoState = (typeof STATES)[number];

const LINKS = [
  { label: "New", href: "/new" },
  { label: "Clothing", href: "/clothing" },
  { label: "Bags", href: "/bags" },
  { label: "Sale", href: "/sale" },
];

export default function GlassNavDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [count, setCount] = React.useState(2);
  const [page, setPage] = React.useState("/new");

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
              setCount(s === "emptyCart" ? 0 : 2);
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

      {/* Glass needs something behind it to show. */}
      <div
        className="relative h-80 overflow-hidden rounded-3xl bg-cover bg-center p-4"
        style={{ backgroundImage: "url(/img/look.webp)" }}
        onClick={(event) => {
          const link = (event.target as Element).closest("nav a");
          if (link) setPage(link.getAttribute("href")!);
        }}
      >
        <GlassNav
          brand="Fieldwork"
          links={LINKS.map((link) => ({ ...link, current: link.href === page }))}
          cartCount={count}
          onCartClick={(event) => {
            event.preventDefault();
            setCount((n) => n + 1);
          }}
          loading={state === "loading"}
        />
      </div>
    </div>
  );
}
