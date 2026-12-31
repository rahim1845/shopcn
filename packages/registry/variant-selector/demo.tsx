"use client";

/**
 * Live preview with state switcher. Every state named in context.json
 * `states` must be reachable here — the docs page embeds this demo.
 */

import * as React from "react";
import type { Variant } from "@/lib/commerce-types";
import { tee, teeSwatches } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { VariantSelector } from "./variant-selector";

const STATES = [
  "default",
  "selected",
  "unavailableCombination",
  "outOfStock",
  "loading",
] as const;
type DemoState = (typeof STATES)[number];

export default function VariantSelectorDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [lastEmit, setLastEmit] = React.useState<string>("—");

  const onVariantChange = (variant: Variant | null) =>
    setLastEmit(variant ? `${variant.id} (${variant.title})` : "null (unpurchasable)");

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

      <VariantSelector
        key={state} // reset internal selection when switching states
        product={tee}
        swatchColors={teeSwatches}
        loading={state === "loading"}
        defaultVariantId={
          state === "selected"
            ? "v_black_m"
            : state === "unavailableCombination"
              ? "v_sand_l"
              : undefined
        }
        onVariantChange={onVariantChange}
      />
      {state === "outOfStock" ? (
        <p className="text-xs text-muted-foreground">
          "Clay" is fully out of stock — visible, struck through, never hidden.
        </p>
      ) : null}

      <p className="border-t pt-3 font-mono text-xs text-muted-foreground">
        onVariantChange → {lastEmit}
      </p>
    </div>
  );
}
