"use client";

/**
 * delivery-estimate — the day it arrives, not how fast it ships. Contract in
 * ./context.json. Dates come from the store; this component never adds days
 * itself.
 */

import * as React from "react";
import type { Money } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/registry/price/price";

const DEFAULT_LABELS = {
  arrives: "Get it",
  cutoff: (left: string) => `Order within ${left}`,
  passed: "Today's cutoff has passed. You'll see the new date at checkout.",
  deliverTo: "Delivering to",
  change: "Change",
  enter: "See the date for your address",
  postalCode: "Postal or ZIP code",
  check: "Check",
  checking: "Checking…",
  cancel: "Cancel",
  free: "free delivery",
  costs: (price: string) => `${price} delivery`,
  unavailable: "We don't deliver this to your address.",
  error: "We couldn't check that code. Please try again.",
  required: "Enter a postal or ZIP code",
};

function everyTick(tick: () => void) {
  const id = setInterval(tick, 10_000);
  return () => clearInterval(id);
}
const readClock = () => Math.floor(Date.now() / 10_000) * 10_000;
const noClock = () => null;

export interface DeliveryEstimateProps extends React.ComponentPropsWithoutRef<"div"> {
  /** Arrival day as YYYY-MM-DD. Leave out when delivery isn't possible. */
  from?: string;
  /** Last possible day, when the carrier only promises a range. */
  to?: string;
  /** ISO moment after which `from` no longer holds. */
  cutoff?: string;
  /** Called once when the cutoff passes on screen. Fetch new dates here. */
  onCutoffPassed?: () => void;
  /** Where the date applies: a postal code or a town. */
  destination?: string;
  /** Look up another code, then pass new props. Reject when that fails. */
  onDestinationChange?: (postalCode: string) => Promise<void> | void;
  cost?: Money;
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function DeliveryEstimate({
  from,
  to,
  cutoff,
  onCutoffPassed,
  destination,
  onDestinationChange,
  cost,
  loading = false,
  locale = "en-US",
  labels: labelOverrides,
  className,
  ...rest
}: DeliveryEstimateProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const id = React.useId();
  const now = React.useSyncExternalStore(everyTick, readClock, noClock);
  const [editing, setEditing] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [problem, setProblem] = React.useState<string | null>(null);
  const change = React.useRef<HTMLButtonElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const wasEditing = React.useRef(false);

  React.useEffect(() => {
    if (editing) input.current?.focus();
    else if (wasEditing.current) change.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  const closes = cutoff ? Date.parse(cutoff) : NaN;
  const left = now === null || Number.isNaN(closes) ? null : closes - now;
  const passed = left !== null && left <= 0;
  const wasOpen = React.useRef(false);
  const latest = React.useRef(onCutoffPassed);
  React.useEffect(() => {
    latest.current = onCutoffPassed;
  });
  React.useEffect(() => {
    if (left === null) return;
    if (!passed) wasOpen.current = true;
    else if (wasOpen.current) {
      wasOpen.current = false;
      latest.current?.();
    }
  }, [left, passed]);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("space-y-2", className)} {...rest}>
        <div className="h-5 w-48 animate-pulse rounded bg-muted" />
        <div className="h-4 w-36 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  // Calendar days have no time zone; UTC keeps them on the day they name.
  const day = new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
  const dayText = (value: string | undefined) => {
    const date = new Date(`${value?.slice(0, 10)}T00:00:00Z`);
    return Number.isNaN(date.getTime()) ? null : day.format(date);
  };
  const first = dayText(from);
  const last = dayText(to);

  const minutes = left === null ? 0 : Math.ceil(left / 60_000);
  const span = (value: number, unit: "hour" | "minute") =>
    new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "short" }).format(value);
  const timeLeft = [
    minutes >= 60 ? span(Math.floor(minutes / 60), "hour") : null,
    minutes % 60 > 0 ? span(minutes % 60, "minute") : null,
  ]
    .filter(Boolean)
    .join(" ");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = input.current?.value.trim() ?? "";
    if (busy) return;
    if (code === "") {
      setProblem(labels.required);
      input.current?.focus();
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      await onDestinationChange?.(code);
      setEditing(false);
    } catch {
      setProblem(labels.error);
      input.current?.focus();
    } finally {
      setBusy(false);
    }
  };

  const link =
    "min-h-6 rounded-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className={cn("flex items-start gap-3 text-sm", className)} {...rest}>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-px size-5 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M1.500 4.500h10v9h-10zM11.500 7.500h3.500l3.500 3v3h-7z" />
        <circle cx="5" cy="15" r="1.500" className="fill-background" />
        <circle cx="14.500" cy="15" r="1.500" className="fill-background" />
      </svg>
      <div className="min-w-0 flex-1 space-y-1">
        <div role="status">
          {first === null ? (
            <p className="font-medium">{labels.unavailable}</p>
          ) : passed ? (
            <p>{labels.passed}</p>
          ) : (
            <p>
              {labels.arrives}{" "}
              <strong className="font-semibold">
                <time dateTime={from}>{first}</time>
                {last !== null && last !== first ? (
                  <>
                    {" – "}
                    <time dateTime={to}>{last}</time>
                  </>
                ) : null}
              </strong>
              {cost ? (
                <span className="text-muted-foreground">
                  {", "}
                  {cost.amount === 0 ? labels.free : labels.costs(formatMoney(cost, locale))}
                </span>
              ) : null}
            </p>
          )}
        </div>
        {first !== null && left !== null && left > 0 ? <p className="text-muted-foreground">{labels.cutoff(timeLeft)}</p> : null}

        {editing ? (
          <form noValidate onSubmit={(event) => void submit(event)} className="space-y-1.5 pt-1">
            <label htmlFor={id} className="font-medium">
              {labels.postalCode}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={input}
                id={id}
                defaultValue={destination}
                autoComplete="postal-code"
                aria-invalid={problem !== null || undefined}
                aria-describedby={problem ? `${id}-problem` : undefined}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setEditing(false);
                }}
                className="h-10 w-32 rounded-md border border-input bg-background px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
              />
              <button
                type="submit"
                aria-disabled={busy || undefined}
                className="h-10 rounded-md bg-primary px-4 font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 aria-disabled:opacity-80"
              >
                {busy ? labels.checking : labels.check}
              </button>
              <button type="button" onClick={() => setEditing(false)} className={cn(link, "px-1")}>
                {labels.cancel}
              </button>
            </div>
            {problem ? (
              <p id={`${id}-problem`} role="alert" className="text-destructive">
                {problem}
              </p>
            ) : null}
          </form>
        ) : destination || onDestinationChange ? (
          <p className="text-muted-foreground">
            {destination ? `${labels.deliverTo} ${destination} ` : null}
            {onDestinationChange ? (
              <button
                ref={change}
                type="button"
                onClick={() => {
                  setProblem(null);
                  setEditing(true);
                }}
                className={link}
              >
                {destination ? labels.change : labels.enter}
              </button>
            ) : null}
          </p>
        ) : null}
      </div>
    </div>
  );
}
