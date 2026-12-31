"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { formatAddress, OrderReviewBlock } from "./order-review-block";

const STATES = ["default", "readOnly", "loading"] as const;
type DemoState = (typeof STATES)[number];

const address = {
  name: "Rahim Rangrez",
  line1: "12 Marina Walk",
  city: "Dubai",
  countryCode: "AE",
};

export default function OrderReviewBlockDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [log, setLog] = React.useState("—");

  const editable = state === "default";
  const rows = [
    { id: "contact", label: "Contact", value: "rahim@example.com", onEdit: editable ? (id: string) => setLog(`onEdit(${id})`) : undefined },
    { id: "address", label: "Shipping address", value: formatAddress(address), onEdit: editable ? (id: string) => setLog(`onEdit(${id})`) : undefined },
    { id: "shipping", label: "Shipping", value: "Express — 1–2 business days", onEdit: editable ? (id: string) => setLog(`onEdit(${id})`) : undefined },
    { id: "payment", label: "Payment", value: "Visa ending 4242", onEdit: editable ? (id: string) => setLog(`onEdit(${id})`) : undefined },
  ];

  return (
    <div className="flex max-w-lg flex-col gap-6">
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

      <OrderReviewBlock rows={rows} loading={state === "loading"} />
      <p className="border-t pt-3 font-mono text-xs text-muted-foreground">last event → {log}</p>
    </div>
  );
}
