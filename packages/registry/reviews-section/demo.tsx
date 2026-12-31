"use client";

import * as React from "react";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ReviewsSection } from "./reviews-section";
import type { Review } from "./reviews-section";

const STATES = ["default", "filtered", "empty", "loading"] as const;
type DemoState = (typeof STATES)[number];

const allReviews: Review[] = [
  { id: "r1", rating: 5, title: "Perfect weight", body: "Heavy but breathable. Exactly as described.", author: "Maya", date: "2026-06-20T10:00:00Z", verified: true },
  { id: "r2", rating: 4, title: "Great, boxy fit", body: "Size down if you're between sizes.", author: "Ale", date: "2026-06-02T10:00:00Z", verified: true },
  { id: "r3", rating: 3, body: "Runs large for me.", author: "Jonas", date: "2026-05-02T10:00:00Z" },
];

export default function ReviewsSectionDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [filter, setFilter] = React.useState<number | null>(null);

  const reviews = filter ? allReviews.filter((r) => r.rating === filter) : allReviews;

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setFilter(null); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <ReviewsSection
        key={state}
        rating={state === "empty" ? { average: 0, count: 0 } : { average: 4.2, count: 57 }}
        reviews={state === "empty" ? [] : reviews}
        distribution={state === "empty" ? undefined : { 5: 30, 4: 15, 3: 8, 2: 3, 1: 1 }}
        onFilterByRating={state === "filtered" ? setFilter : undefined}
        activeFilter={filter}
        hasMore={state === "default"}
        onLoadMore={() => {}}
        loading={state === "loading"}
        writeReviewSlot={
          <button className="rounded-md border border-input px-3 py-1.5 text-sm hover:bg-muted">
            Write a review
          </button>
        }
      />
    </div>
  );
}
