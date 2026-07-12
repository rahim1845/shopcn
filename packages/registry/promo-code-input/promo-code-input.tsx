"use client";

/**
 * promo-code-input — disclosure-collapsed promo entry. Contract in
 * ./context.json.
 */

import * as React from "react";
import type { Discount } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  toggle: "Have a promo code?",
  label: "Promo code",
  apply: "Apply",
  applying: "Applying…",
  applyingAnnouncement: "Applying promo code",
  appliedAnnouncement: (code: string) => `Promo code ${code} applied`,
  remove: (code: string) => `Remove code ${code}`,
  error: "That code didn't work. Check it and try again.",
};

export interface PromoCodeInputProps {
  /** The currently applied discount (parent owns cart state). */
  applied?: Discount | null;
  onApply?: (code: string) => Promise<void> | void;
  onRemove?: () => void;
  /** false = field always visible (promo-heavy brands). */
  collapsible?: boolean;
  /** Skeleton while the cart streams in. */
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

type Phase = "idle" | "applying" | "error";

export function PromoCodeInput({
  applied = null,
  onApply,
  onRemove,
  collapsible = true,
  loading = false,
  labels: labelOverrides,
  className,
}: PromoCodeInputProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();
  const [expanded, setExpanded] = React.useState(!collapsible);
  const [code, setCode] = React.useState("");
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [errorMessage, setErrorMessage] = React.useState(labels.error);
  const inputRef = React.useRef<HTMLInputElement>(null);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("h-9 w-40 animate-pulse rounded-md bg-muted", className)} />
    );
  }

  if (applied) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <span className="inline-flex items-center gap-2 rounded-md bg-muted px-2.5 py-1.5 font-mono text-xs">
          {applied.code ?? applied.label}
        </span>
        <span role="status" className="sr-only">
          {labels.appliedAnnouncement(applied.code ?? applied.label)}
        </span>
        {onRemove ? (
          <button
            type="button"
            onClick={onRemove}
            className="text-xs text-muted-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {labels.remove(applied.code ?? applied.label)}
          </button>
        ) : null}
      </div>
    );
  }

  const submit = async () => {
    const trimmed = code.trim();
    if (trimmed === "" || phase === "applying") return;
    setPhase("applying");
    try {
      await onApply?.(trimmed);
      setPhase("idle");
      setCode("");
    } catch (error) {
      setErrorMessage(error instanceof Error && error.message ? error.message : labels.error);
      setPhase("error"); // code intentionally preserved for correction
    }
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {collapsible ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={`${id}-region`}
          onClick={() => {
            setExpanded((prev) => !prev);
            if (!expanded) requestAnimationFrame(() => inputRef.current?.focus());
          }}
          className="w-fit text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {labels.toggle}
        </button>
      ) : null}

      <div id={`${id}-region`} hidden={collapsible && !expanded}>
        <label htmlFor={`${id}-input`} className="sr-only">
          {labels.label}
        </label>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            id={`${id}-input`}
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={code}
            readOnly={phase === "applying"}
            aria-describedby={phase === "error" ? `${id}-error` : undefined}
            aria-invalid={phase === "error" || undefined}
            onChange={(event) => {
              setCode(event.target.value);
              if (phase === "error") setPhase("idle");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void submit();
              }
            }}
            placeholder={labels.label}
            className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="button"
            aria-disabled={phase === "applying" || undefined}
            onClick={() => void submit()}
            className="h-9 shrink-0 rounded-md border border-input px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:opacity-60"
          >
            {phase === "applying" ? labels.applying : labels.apply}
          </button>
        </div>
        <span
          role="status"
          id={`${id}-error`}
          className={cn("mt-1.5 block text-sm", phase === "error" ? "text-destructive" : "sr-only")}
        >
          {phase === "applying" ? labels.applyingAnnouncement : phase === "error" ? errorMessage : ""}
        </span>
      </div>
    </div>
  );
}
