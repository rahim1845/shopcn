"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ExpressCheckoutButtons } from "./express-checkout-buttons";

const STATES = ["default", "single", "empty", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function ExpressCheckoutButtonsDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [log, setLog] = React.useState("—");

  const fallbacks =
    state === "empty"
      ? []
      : state === "single"
        ? [{ id: "wallet-a", label: "Wallet A (placeholder)", onClick: () => setLog("wallet-a") }]
        : [
            { id: "wallet-a", label: "Wallet A (placeholder)", onClick: () => setLog("wallet-a") },
            { id: "wallet-b", label: "Wallet B (placeholder)", onClick: () => setLog("wallet-b") },
          ];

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

      <ExpressCheckoutButtons fallbackWallets={fallbacks} loading={state === "loading"} />
      {state === "empty" ? (
        <p className="text-xs text-muted-foreground">No wallets available → the component renders nothing (this note is the demo, not the component).</p>
      ) : (
        <p className="font-mono text-xs text-muted-foreground">clicked → {log} · real deployments pass each wallet&apos;s own SDK button via the `wallets` prop</p>
      )}
    </div>
  );
}
