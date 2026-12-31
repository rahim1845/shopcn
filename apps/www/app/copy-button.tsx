"use client";

import * as React from "react";

/** Copies `text`; swaps its label for "Copied" (or "Copy failed") briefly. */
export function CopyButton({
  text,
  label,
  ariaLabel,
  className,
}: {
  text: string;
  label: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [status, setStatus] = React.useState<"idle" | "copied" | "failed">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    let next: "copied" | "failed" = "copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = "failed";
    }
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 1800);
  };

  return (
    <button type="button" onClick={copy} aria-label={status === "idle" ? ariaLabel : undefined} className={className}>
      <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {status === "copied" ? (
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        ) : (
          <>
            <rect x="9" y="9" width="11" height="11" rx="2.5" />
            <path d="M5.5 15A1.5 1.5 0 0 1 4 13.500V6a2 2 0 0 1 2-2h7.500A1.500 1.500 0 0 1 15 5.500" />
          </>
        )}
      </svg>
      <span aria-live="polite">{status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : label}</span>
    </button>
  );
}
