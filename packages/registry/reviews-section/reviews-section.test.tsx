import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { ReviewsSection } from "./reviews-section";
import type { Review } from "./reviews-section";

const rating = { average: 4.5, count: 100 };
const distribution = { 5: 70, 4: 20, 3: 5, 2: 3, 1: 2 } as const;
const reviews: Review[] = [
  { id: "r1", rating: 5, title: "Perfect weight", body: "Heavy but breathable.", author: "Maya", date: "2026-06-20T10:00:00Z", verified: true },
  { id: "r2", rating: 3, body: "Runs large.", author: "Jonas", date: "2026-05-02T10:00:00Z" },
];

describe("states (context.json)", () => {
  it("default: summary, distribution with counts, review articles with headings", () => {
    render(
      <ReviewsSection rating={rating} reviews={reviews} distribution={distribution} locale="en-US" />
    );
    expect(screen.getByText("4.5")).toBeInTheDocument();
    expect(screen.getByText("5 stars: 70 reviews")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Perfect weight" })).toBeInTheDocument();
    expect(screen.getByText("Verified purchase")).toBeInTheDocument();
    // static distribution rows are not buttons without a filter callback
    expect(screen.queryByRole("button", { name: /5 stars/i })).not.toBeInTheDocument();
  });

  it("filtered: rows become aria-pressed filter buttons; active click clears", async () => {
    const user = userEvent.setup();
    const onFilterByRating = vi.fn();
    render(
      <ReviewsSection
        rating={rating}
        reviews={reviews}
        distribution={distribution}
        onFilterByRating={onFilterByRating}
        activeFilter={5}
      />
    );
    const row = screen.getByRole("button", { name: "5 stars: 70 reviews" });
    expect(row).toHaveAttribute("aria-pressed", "true");
    await user.click(row);
    expect(onFilterByRating).toHaveBeenCalledWith(null); // toggling active clears
    await user.click(screen.getByRole("button", { name: "3 stars: 5 reviews" }));
    expect(onFilterByRating).toHaveBeenCalledWith(3);
  });

  it("empty: no zero-star summary, message + write slot", () => {
    render(
      <ReviewsSection
        rating={{ average: 0, count: 0 }}
        reviews={[]}
        writeReviewSlot={<button>Write a review</button>}
      />
    );
    expect(screen.getByText("No reviews yet.")).toBeInTheDocument();
    expect(screen.queryByText("0")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Write a review" })).toBeInTheDocument();
  });

  it("loading: busy skeleton, no content", () => {
    render(<ReviewsSection rating={rating} reviews={reviews} loading />);
    expect(screen.queryByText("4.5")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("dates are locale-formatted <time> elements with ISO dateTime", () => {
    render(<ReviewsSection rating={rating} reviews={reviews} locale="en-US" />);
    const time = screen.getByText("Jun 20, 2026");
    expect(time.tagName).toBe("TIME");
    expect(time).toHaveAttribute("dateTime", "2026-06-20T10:00:00Z");
  });

  it("load more renders only with hasMore + onLoadMore, and emits", async () => {
    const user = userEvent.setup();
    const onLoadMore = vi.fn();
    const { rerender } = render(
      <ReviewsSection rating={rating} reviews={reviews} hasMore onLoadMore={onLoadMore} />
    );
    await user.click(screen.getByRole("button", { name: "Load more reviews" }));
    expect(onLoadMore).toHaveBeenCalled();
    rerender(<ReviewsSection rating={rating} reviews={reviews} hasMore={false} onLoadMore={onLoadMore} />);
    expect(screen.queryByRole("button", { name: /load more/i })).not.toBeInTheDocument();
  });

  it("per-review stars carry a text rating without a count", () => {
    render(<ReviewsSection rating={rating} reviews={[reviews[1]!]} />);
    const article = screen.getByRole("article");
    expect(within(article).getByText("Rated 3 out of 5")).toBeInTheDocument();
    expect(within(article).queryByText("(1)")).not.toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    // rendered one at a time — a page has one Reviews landmark
    const first = render(
      <ReviewsSection rating={rating} reviews={reviews} distribution={distribution} onFilterByRating={() => {}} />
    );
    expect(await axe(first.container)).toHaveNoViolations();
    first.unmount();
    const empty = render(<ReviewsSection rating={{ average: 0, count: 0 }} reviews={[]} />);
    expect(await axe(empty.container)).toHaveNoViolations();
    empty.unmount();
    const loading = render(<ReviewsSection rating={rating} reviews={[]} loading />);
    expect(await axe(loading.container)).toHaveNoViolations();
  });
});

describe("bad data", () => {
  it("a review without a readable date keeps its text and drops the date", () => {
    const { container } = render(
      <ReviewsSection rating={rating} distribution={distribution} reviews={[{ ...reviews[0]!, date: "" }]} />
    );
    expect(screen.getByText(reviews[0]!.author, { exact: false })).toBeInTheDocument();
    expect(container.querySelector("time")).toBeNull();
  });
});
