/**
 * rating-stars — accessible rating display. Contract in ./context.json.
 * Static, server-component friendly.
 */

import type * as React from "react";
import type { ProductRating } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  rated: (average: string, count: number) =>
    `Rated ${average} out of 5 from ${count} review${count === 1 ? "" : "s"}`,
  none: "No reviews yet",
};

export interface RatingStarsProps extends React.ComponentPropsWithoutRef<"p"> {
  rating?: ProductRating | null;
  /** Link target for the count (jump to reviews-section). */
  href?: string;
  /** Show the numeric average next to the glyphs. */
  showAverage?: boolean;
  /** Hide the "(N)" count (e.g. per-review stars in reviews-section). */
  showCount?: boolean;
  /** What to render at 0 reviews: nothing (default) or explanatory text. */
  zeroState?: "hidden" | "text";
  loading?: boolean;
  /** BCP-47 locale. Defaults to en-US so server and browser render the same text. */
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function RatingStars({
  rating,
  href,
  showAverage = false,
  showCount = true,
  zeroState = "hidden",
  loading = false,
  locale = "en-US",
  labels: labelOverrides,
  className,
  ...rest
}: RatingStarsProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  if (loading) {
    return (
      <p
        aria-hidden="true"
        className={cn("inline-block h-4 w-24 animate-pulse rounded bg-muted", className)}
        {...rest}
      />
    );
  }

  if (!rating || rating.count === 0) {
    if (zeroState === "text") {
      return (
        <p className={cn("text-xs text-muted-foreground", className)} {...rest}>
          {labels.none}
        </p>
      );
    }
    return null;
  }

  const clamped = Math.min(5, Math.max(0, rating.average));
  // Visual rounds to halves; the sr sentence keeps the exact average.
  const halfSteps = Math.round(clamped * 2) / 2;
  const fillPercent = (halfSteps / 5) * 100;
  const numberFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const averageText = numberFormat.format(Math.round(clamped * 10) / 10);
  const countText = `(${new Intl.NumberFormat(locale).format(rating.count)})`;

  // The glyphs/average/count are decorative; the sr-only sentence carries the
  // meaning. When linked, ALL of it lives inside a single anchor so the link is
  // visible where it's focused (a lone sr-only link would make focus vanish for
  // sighted keyboard users) and takes its accessible name from that sentence.
  const inner = (
    <>
      <span aria-hidden="true" className="relative inline-block leading-none">
        <span className="text-muted-foreground">☆☆☆☆☆</span>
        <span
          className="absolute inset-y-0 start-0 overflow-hidden whitespace-nowrap text-foreground"
          style={{ width: `${fillPercent}%` }}
        >
          ★★★★★
        </span>
      </span>
      {showAverage ? <span aria-hidden="true">{averageText}</span> : null}
      {showCount ? (
        <span aria-hidden="true" className="text-muted-foreground">
          {countText}
        </span>
      ) : null}
      <span className="sr-only">{labels.rated(averageText, rating.count)}</span>
    </>
  );

  return (
    <p className={cn("inline-flex items-center gap-1 text-xs", className)} {...rest}>
      {href ? (
        <a
          href={href}
          className="inline-flex items-center gap-1 rounded-sm underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {inner}
        </a>
      ) : (
        inner
      )}
    </p>
  );
}
