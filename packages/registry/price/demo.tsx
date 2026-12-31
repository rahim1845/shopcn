"use client";

import * as React from "react";
import { usd } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { Price } from "./price";

const STATES = ["default", "sale", "range", "unitPriced", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function PriceDemo() {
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
              state === s
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <div className="text-2xl">
        {state === "default" && <Price value={{ current: usd(3500) }} />}
        {state === "sale" && <Price value={{ current: usd(3500), compareAt: usd(4500) }} />}
        {state === "range" && (
          <div className="flex flex-col gap-2">
            <Price value={{ min: usd(2900), max: usd(4900) }} />
            <Price value={{ min: usd(2900), max: usd(4900) }} rangeStyle="short" />
          </div>
        )}
        {state === "unitPriced" && (
          <Price
            value={{
              current: { amount: 250, currencyCode: "EUR" },
              unitPrice: { amount: { amount: 100, currencyCode: "EUR" }, unit: "100 ml" },
            }}
          />
        )}
        {state === "loading" && <Price value={usd(1)} loading />}
      </div>
    </div>
  );
}
