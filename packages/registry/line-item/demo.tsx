"use client";

import * as React from "react";
import type { LineItem as LineItemValue } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { LineItem } from "./line-item";

const STATES = ["default", "readOnly", "updating", "loading"] as const;
type DemoState = (typeof STATES)[number];

const line: LineItemValue = {
  id: "l1",
  productId: "p1",
  variantId: "v1",
  title: "Heavyweight Organic Tee",
  image: { src: "/img/tee.webp", alt: "" },
  variantTitle: "Black / M",
  quantity: 2,
  unitPrice: usd(3500),
  compareAtUnitPrice: usd(4500),
  lineTotal: usd(7000),
};

export default function LineItemDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [log, setLog] = React.useState("—");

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

      <ul aria-label="Demo cart items" className="max-w-md list-none divide-y divide-border p-0">
        <LineItem
          key={state}
          line={line}
          loading={state === "loading"}
          updating={state === "updating"}
          showLineTotal
          onQuantityChange={state === "readOnly" ? undefined : (id, q) => setLog(`onQuantityChange(${id}, ${q})`)}
          onRemove={state === "readOnly" ? undefined : (id) => setLog(`onRemove(${id})`)}
        />
      </ul>

      <p className="border-t pt-3 font-mono text-xs text-muted-foreground">last event → {log}</p>
    </div>
  );
}
