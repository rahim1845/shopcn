"use client";

/**
 * order-tracking-timeline — fulfillment progress. Contract in ./context.json.
 */

import * as React from "react";
import type { FulfillmentEvent } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  timeline: "Order progress",
  empty: "Preparing your order",
  track: (number: string) => `Track with carrier — ${number}`,
};

export interface OrderTrackingTimelineProps extends React.ComponentPropsWithoutRef<"div"> {
  events: FulfillmentEvent[];
  /** Expected future steps (labels only), rendered muted. */
  expectedSteps?: string[];
  trackingNumber?: string;
  trackingUrl?: string;
  loading?: boolean;
  /** BCP-47 locale. Defaults to en-US so server and browser render the same text. */
  locale?: string;
  /** IANA zone, e.g. "Asia/Dubai". Defaults to the shopper's own. */
  timeZone?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

const noSubscribe = () => () => {};

/** Tracking links come from carrier feeds, so a `javascript:` address is refused. */
function isWebLink(url: string): boolean {
  try {
    return /^https?:$/.test(new URL(url, "https://relative.invalid").protocol);
  } catch {
    return false;
  }
}

export function OrderTrackingTimeline({
  events,
  expectedSteps = [],
  trackingNumber,
  trackingUrl,
  loading = false,
  locale = "en-US",
  timeZone,
  labels: labelOverrides,
  className,
  ...rest
}: OrderTrackingTimelineProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  // The server can't know the shopper's time zone, so it renders UTC and the
  // browser switches to local time right after hydration.
  const hydrated = React.useSyncExternalStore(noSubscribe, () => true, () => false);
  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timeZone ?? (hydrated ? undefined : "UTC"),
  });

  if (loading) {
    return (
      <div aria-busy="true" role="group" aria-label={labels.timeline} className={cn("space-y-3", className)} {...rest}>
        {[0, 1, 2].map((i) => (
          <div key={i} aria-hidden="true" className="flex items-center gap-3">
            <div className="size-3 animate-pulse rounded-full bg-muted" />
            <div className="h-3.5 w-48 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  const shown: FulfillmentEvent[] = events.length > 0 ? events : [];
  const currentIndex = shown.length - 1;

  return (
    <div className={cn("space-y-4", className)} {...rest}>
      <ol aria-label={labels.timeline} className="space-y-0">
        {shown.length === 0 ? (
          <li aria-current="step" className="flex gap-3 pb-4">
            <span aria-hidden="true" className="mt-1 size-3 shrink-0 rounded-full bg-primary" />
            <span className="text-sm font-medium">{labels.empty}</span>
          </li>
        ) : (
          shown.map((event, index) => {
            const isCurrent = index === currentIndex;
            return (
              <li
                key={`${event.timestamp}-${index}`}
                aria-current={isCurrent ? "step" : undefined}
                className={cn("relative flex gap-3 pb-5", index < shown.length - 1 || expectedSteps.length > 0 ? "border-s-0" : "")}
              >
                <span className="relative flex flex-col items-center">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1 size-3 shrink-0 rounded-full",
                      isCurrent ? "bg-primary ring-2 ring-primary/30" : "bg-foreground"
                    )}
                  />
                  {index < shown.length - 1 || expectedSteps.length > 0 ? (
                    <span aria-hidden="true" className="mt-1 w-px flex-1 bg-border" />
                  ) : null}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5 pb-1">
                  <span className={cn("text-sm", isCurrent ? "font-semibold" : "font-medium")}>
                    {event.label}
                  </span>
                  {Number.isNaN(Date.parse(event.timestamp)) ? null : (
                    <time dateTime={event.timestamp} className="text-xs text-muted-foreground">
                      {dateFormat.format(new Date(event.timestamp))}
                    </time>
                  )}
                  {event.description ? (
                    <span className="text-xs text-muted-foreground">{event.description}</span>
                  ) : null}
                </span>
              </li>
            );
          })
        )}
        {expectedSteps.map((step, index) => (
          <li key={step} className="relative flex gap-3 pb-5 text-muted-foreground">
            <span className="relative flex flex-col items-center">
              <span aria-hidden="true" className="mt-1 size-3 shrink-0 rounded-full border border-border bg-background" />
              {index < expectedSteps.length - 1 ? (
                <span aria-hidden="true" className="mt-1 w-px flex-1 bg-border" />
              ) : null}
            </span>
            <span className="text-sm">{step}</span>
          </li>
        ))}
      </ol>

      {trackingNumber && trackingUrl && isWebLink(trackingUrl) ? (
        <a
          href={trackingUrl}
          rel="noopener noreferrer"
          target="_blank"
          className="inline-block text-sm underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          {labels.track(trackingNumber)}
        </a>
      ) : null}
    </div>
  );
}
