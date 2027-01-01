"use client";

/**
 * sale-countdown — time left on an offer that really ends. Contract in
 * ./context.json. The end time is always written out, and at zero the offer
 * is shown as over; the clock never restarts.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  title: "Sale ends in",
  soon: "Last hour",
  ended: "This sale has ended",
  endsAt: (when: string) => `Ends ${when}`,
  days: "days",
  hours: "hrs",
  minutes: "min",
  seconds: "sec",
};

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function everySecond(tick: () => void) {
  const id = setInterval(tick, SECOND);
  return () => clearInterval(id);
}
const readClock = () => Math.floor(Date.now() / SECOND) * SECOND;
const noClock = () => null;

export interface SaleCountdownProps extends React.ComponentPropsWithoutRef<"div"> {
  /** ISO 8601 moment the price really changes. */
  endsAt: string;
  /** Called once, when the clock reaches zero on screen. Change the price here. */
  onEnd?: () => void;
  loading?: boolean;
  /** BCP-47 locale. Defaults to en-US so server and browser render the same text. */
  locale?: string;
  /** IANA zone for the written end time. Defaults to the shopper's own. */
  timeZone?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function SaleCountdown({
  endsAt,
  onEnd,
  loading = false,
  locale = "en-US",
  timeZone,
  labels: labelOverrides,
  className,
  ...rest
}: SaleCountdownProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  // null on the server, which can't know when the page will be read.
  const now = React.useSyncExternalStore(everySecond, readClock, noClock);
  const end = new Date(endsAt).getTime();
  const left = now === null ? null : Math.max(0, end - now);
  const ended = left === 0;

  const wasRunning = React.useRef(false);
  const latestOnEnd = React.useRef(onEnd);
  React.useEffect(() => {
    latestOnEnd.current = onEnd;
  });
  React.useEffect(() => {
    if (left === null) return;
    if (left > 0) wasRunning.current = true;
    else if (wasRunning.current) {
      wasRunning.current = false;
      latestOnEnd.current?.();
    }
  }, [left]);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("space-y-2", className)} {...rest}>
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
        <div className="h-14 w-60 animate-pulse rounded-md bg-muted" />
      </div>
    );
  }

  // Without a real end time there is no honest clock to show.
  if (Number.isNaN(end)) return null;

  const when = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timeZone ?? (now === null ? "UTC" : undefined),
  }).format(end);

  if (ended) {
    return (
      <div role="status" className={cn("text-sm font-medium text-muted-foreground", className)} {...rest}>
        {labels.ended}
      </div>
    );
  }

  const soon = left !== null && left < HOUR;
  const units: [label: string, value: number | null][] = [
    [labels.days, left === null ? null : Math.floor(left / DAY)],
    [labels.hours, left === null ? null : Math.floor((left % DAY) / HOUR)],
    [labels.minutes, left === null ? null : Math.floor((left % HOUR) / MINUTE)],
    [labels.seconds, left === null ? null : Math.floor((left % MINUTE) / SECOND)],
  ];
  const shown = left !== null && left < DAY ? units.slice(1) : units;

  return (
    <div className={cn("space-y-2", className)} {...rest}>
      <p className={cn("text-sm font-medium", soon && "text-price-sale")}>{soon ? labels.soon : labels.title}</p>
      {/* A ticking live region would never stop talking. Screen readers get
          the written end time below instead. */}
      <div role="timer" aria-live="off" aria-label={labels.endsAt(when)} className="flex gap-1.5">
        {shown.map(([label, value]) => (
          <span key={label} aria-hidden="true" className="flex w-14 flex-col items-center gap-1 rounded-md bg-muted pb-1.5 pt-2">
            <span className="overflow-hidden text-xl font-semibold leading-none tabular-nums">
              <span
                key={value}
                className="block transition duration-300 ease-out motion-reduce:transition-none motion-safe:starting:-translate-y-2 motion-safe:starting:opacity-0"
              >
                {value === null ? "––" : String(value).padStart(2, "0")}
              </span>
            </span>
            <span className="text-xs text-muted-foreground">{label}</span>
          </span>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        <time dateTime={endsAt}>{labels.endsAt(when)}</time>
      </p>
    </div>
  );
}
