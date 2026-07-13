"use client";

/**
 * checkout-steps — progress indicator. Contract in ./context.json.
 */

import type * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  nav: "Checkout progress",
  completed: "completed",
};

export interface CheckoutStep {
  id: string;
  label: string;
  /** Completed steps render as links to this target. */
  href?: string;
}

export interface CheckoutStepsProps extends React.ComponentPropsWithoutRef<"nav"> {
  steps: CheckoutStep[];
  currentStepId: string;
  /** Button-based navigation for completed steps (href wins when both given). */
  onNavigate?: (stepId: string) => void;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function CheckoutSteps({
  steps,
  currentStepId,
  onNavigate,
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: CheckoutStepsProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const currentIndex = steps.findIndex((s) => s.id === currentStepId);

  if (loading) {
    return (
      <nav aria-label={labels.nav} aria-busy="true" className={className} {...rest}>
        <div aria-hidden="true" className="flex gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-4 w-20 animate-pulse rounded bg-muted" />
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav aria-label={labels.nav} className={className} {...rest}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        {steps.map((step, index) => {
          const state =
            index < currentIndex ? "completed" : index === currentIndex ? "current" : "future";
          const numbered = (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-5 items-center justify-center rounded-full border text-xs",
                  state === "current" && "border-primary bg-primary text-primary-foreground",
                  state === "completed" && "border-primary text-primary",
                  state === "future" && "border-border text-muted-foreground"
                )}
              >
                {index + 1}
              </span>
              <span
                className={cn(
                  state === "current" && "font-semibold",
                  state === "future" && "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
              {state === "completed" ? (
                <span className="sr-only"> ({labels.completed})</span>
              ) : null}
            </>
          );

          return (
            <li
              key={step.id}
              aria-current={state === "current" ? "step" : undefined}
              className="flex items-center gap-2"
            >
              {state === "completed" && step.href ? (
                <a
                  href={step.href}
                  className="flex items-center gap-2 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                  {numbered}
                </a>
              ) : state === "completed" && onNavigate ? (
                <button
                  type="button"
                  onClick={() => onNavigate(step.id)}
                  className="flex items-center gap-2 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                  {numbered}
                </button>
              ) : (
                <span className="flex items-center gap-2">{numbered}</span>
              )}
              {index < steps.length - 1 ? (
                <span aria-hidden="true" className="text-muted-foreground">
                  →
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
