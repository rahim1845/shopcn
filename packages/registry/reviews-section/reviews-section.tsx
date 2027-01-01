"use client";

/**
 * reviews-section — summary + distribution + review list.
 * Contract in ./context.json.
 */

import type * as React from "react";
import type { ProductRating } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { RatingStars } from "@/registry/rating-stars/rating-stars";

/**
 * Local shape — promotion into @shopcn/types is flagged for founder
 * sign-off (type additions are inventory-adjacent decisions).
 */
export interface Review {
  id: string;
  /** 1–5 */
  rating: number;
  title?: string;
  body: string;
  author: string;
  /** ISO 8601 */
  date: string;
  verified?: boolean;
}

const DEFAULT_LABELS = {
  heading: "Reviews",
  distributionRow: (stars: number, count: number) =>
    `${stars} star${stars === 1 ? "" : "s"}: ${count} review${count === 1 ? "" : "s"}`,
  verified: "Verified purchase",
  empty: "No reviews yet.",
  loadMore: "Load more reviews",
  filterCleared: "Showing all reviews",
};

export interface ReviewsSectionProps extends React.ComponentPropsWithoutRef<"section"> {
  rating: ProductRating | null;
  reviews: Review[];
  /** counts[5] … counts[1] — reviews per star value. */
  distribution?: Partial<Record<1 | 2 | 3 | 4 | 5, number>>;
  /** When provided, distribution rows become filters. */
  onFilterByRating?: (stars: number | null) => void;
  activeFilter?: number | null;
  onLoadMore?: () => void;
  hasMore?: boolean;
  /** Rendered in the header and in the empty state (write-review CTA). */
  writeReviewSlot?: React.ReactNode;
  loading?: boolean;
  /** BCP-47 locale. Defaults to en-US so server and browser render the same text. */
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function ReviewsSection({
  rating,
  reviews,
  distribution,
  onFilterByRating,
  activeFilter = null,
  onLoadMore,
  hasMore = false,
  writeReviewSlot,
  loading = false,
  locale = "en-US",
  labels: labelOverrides,
  className,
  ...rest
}: ReviewsSectionProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });

  if (loading) {
    return (
      <section aria-busy="true" aria-label={labels.heading} className={cn("space-y-6", className)} {...rest}>
        <div aria-hidden="true" className="space-y-3">
          <div className="h-8 w-24 animate-pulse rounded bg-muted" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-3 w-56 animate-pulse rounded bg-muted" />
          ))}
        </div>
      </section>
    );
  }

  const empty = !rating || rating.count === 0 || reviews.length === 0;

  return (
    <section aria-label={labels.heading} className={cn("space-y-6", className)} {...rest}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight">{labels.heading}</h2>
        {writeReviewSlot}
      </div>

      {empty ? (
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-3xl font-semibold tabular-nums">
              {new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(rating.average)}
            </span>
            <RatingStars rating={rating} locale={locale} className="text-sm" />
          </div>

          {distribution ? (
            <ul className="max-w-sm space-y-1.5">
              {([5, 4, 3, 2, 1] as const).map((stars) => {
                const count = distribution[stars] ?? 0;
                const percent = rating.count > 0 ? (count / rating.count) * 100 : 0;
                const row = (
                  <>
                    <span aria-hidden="true" className="w-12 shrink-0 text-xs text-muted-foreground">
                      {stars} ★
                    </span>
                    <span aria-hidden="true" className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <span className="absolute inset-y-0 start-0 rounded-full bg-foreground" style={{ width: `${percent}%` }} />
                    </span>
                    <span aria-hidden="true" className="w-8 shrink-0 text-end text-xs tabular-nums text-muted-foreground">
                      {count}
                    </span>
                    <span className="sr-only">{labels.distributionRow(stars, count)}</span>
                  </>
                );
                return (
                  <li key={stars}>
                    {onFilterByRating ? (
                      <button
                        type="button"
                        aria-pressed={activeFilter === stars}
                        onClick={() => onFilterByRating(activeFilter === stars ? null : stars)}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-md px-1 py-0.5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          activeFilter === stars && "bg-muted"
                        )}
                      >
                        {row}
                      </button>
                    ) : (
                      <span className="flex items-center gap-2 px-1 py-0.5">{row}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : null}

          <ul className="divide-y divide-border">
            {reviews.map((review) => (
              <li key={review.id}>
                <article className="space-y-1.5 py-4">
                  {review.title ? (
                    <h3 className="text-sm font-medium">{review.title}</h3>
                  ) : null}
                  <RatingStars
                    rating={{ average: review.rating, count: 1 }}
                    showCount={false}
                    labels={{ rated: (avg) => `Rated ${avg} out of 5` }}
                    className="text-xs"
                  />
                  <p className="text-xs text-muted-foreground">
                    {review.author}
                    {Number.isNaN(Date.parse(review.date)) ? null : (
                      <>
                        {" · "}
                        <time dateTime={review.date}>{dateFormat.format(new Date(review.date))}</time>
                      </>
                    )}
                    {review.verified ? (
                      <span className="ms-2 rounded bg-muted px-1.5 py-0.5 text-[11px]">
                        {labels.verified}
                      </span>
                    ) : null}
                  </p>
                  <p className="text-sm">{review.body}</p>
                </article>
              </li>
            ))}
          </ul>

          {hasMore && onLoadMore ? (
            <button
              type="button"
              onClick={onLoadMore}
              className="rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {labels.loadMore}
            </button>
          ) : null}
        </>
      )}
    </section>
  );
}
