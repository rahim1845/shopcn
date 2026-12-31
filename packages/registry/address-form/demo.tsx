"use client";

import * as React from "react";
import type { Address } from "@/lib/commerce-types";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { AddressForm } from "./address-form";

const STATES = ["default", "invalid", "submitting", "loading"] as const;
type DemoState = (typeof STATES)[number];

const countries = [
  { code: "AE", name: "United Arab Emirates" },
  { code: "DE", name: "Germany" },
  { code: "GB", name: "United Kingdom" },
  { code: "IN", name: "India" },
  { code: "US", name: "United States" },
];

export default function AddressFormDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [submitted, setSubmitted] = React.useState<Address | null>(null);

  return (
    <div className="flex max-w-md flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setSubmitted(null); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <AddressForm
        key={state}
        countries={countries}
        autocompleteSection="shipping"
        submitting={state === "submitting"}
        loading={state === "loading"}
        errors={
          state === "invalid"
            ? { line1: "Enter your street address", city: "Enter your town or city" }
            : undefined
        }
        onSubmit={setSubmitted}
      />
      {submitted ? (
        <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">
          {JSON.stringify(submitted, null, 2)}
        </pre>
      ) : null}
    </div>
  );
}
