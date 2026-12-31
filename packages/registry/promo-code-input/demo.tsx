"use client";

import * as React from "react";
import type { Discount } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { PromoCodeInput } from "./promo-code-input";

const STATES = ["default", "expanded", "applied", "error", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function PromoCodeInputDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [applied, setApplied] = React.useState<Discount | null>(null);

  const demoApplied: Discount = { code: "SUMMER10", label: "Summer sale", amount: usd(880) };

  const onApply = async (code: string) => {
    await new Promise((r) => setTimeout(r, 500));
    if (state === "error" || code.toUpperCase() !== "SUMMER10") {
      throw new Error(`"${code}" isn't a valid code. Try SUMMER10.`);
    }
    setApplied(demoApplied);
  };

  return (
    <div className="flex max-w-sm flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => {
              setState(s);
              setApplied(s === "applied" ? demoApplied : null);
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

      <PromoCodeInput
        key={state}
        applied={applied}
        onApply={onApply}
        onRemove={() => setApplied(null)}
        collapsible={state === "default"}
        loading={state === "loading"}
      />
      {state !== "loading" && state !== "applied" ? (
        <p className="text-xs text-muted-foreground">
          Try SUMMER10 (valid){state === "error" ? " — this tab forces a rejection" : ", or any other code to see the error"}
        </p>
      ) : null}
    </div>
  );
}
