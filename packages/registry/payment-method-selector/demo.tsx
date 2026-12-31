"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { PaymentMethodSelector } from "./payment-method-selector";

const STATES = ["default", "collapsed", "disabledOption", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function PaymentMethodSelectorDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [selected, setSelected] = React.useState<string | null>("card");

  const methods = [
    {
      id: "card",
      label: "Card",
      description: "Visa, Mastercard, Amex",
      detail: (
        <p className="text-xs text-muted-foreground">
          Your payment provider&apos;s card fields mount here (Stripe Elements
          etc.) — shopcn never renders payment inputs itself.
        </p>
      ),
    },
    { id: "cod", label: "Cash on delivery", description: "Pay when it arrives" },
    {
      id: "bank",
      label: "Bank transfer",
      description: state === "disabledOption" ? "Unavailable in your region" : "1–2 day processing",
      disabled: state === "disabledOption",
    },
  ];

  return (
    <div className="flex max-w-md flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setSelected(s === "collapsed" ? null : "card"); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <PaymentMethodSelector
        methods={methods}
        selectedId={selected}
        onSelect={setSelected}
        loading={state === "loading"}
      />
    </div>
  );
}
