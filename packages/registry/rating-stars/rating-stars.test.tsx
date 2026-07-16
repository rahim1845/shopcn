import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { RatingStars } from "./rating-stars";

const rating = { average: 4.6, count: 128 };

describe("states (context.json)", () => {
  it("default: glyphs hidden from SR, sentence carries exact average", () => {
    render(<RatingStars rating={rating} locale="en-US" />);
    expect(screen.getByText(/rated 4.6 out of 5 from 128 reviews/i)).toBeInTheDocument();
    expect(screen.getByText("(128)")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("★★★★★").parentElement).toHaveAttribute("aria-hidden", "true");
  });

  it("linked: sr link points at the reviews section", () => {
    render(<RatingStars rating={rating} href="#reviews" />);
    expect(screen.getByRole("link", { name: /rated 4.6/i })).toHaveAttribute("href", "#reviews");
  });

  it("linked: exactly one link, and it wraps the VISIBLE stars/count", () => {
    const { container } = render(<RatingStars rating={rating} href="#reviews" />);
    const links = container.querySelectorAll("a");
    // A lone sr-only link would be focusable but invisible — focus would vanish
    // for sighted keyboard users (WCAG 2.4.7).
    expect(links).toHaveLength(1);
    const link = links[0]!;
    expect(link.className).not.toContain("sr-only");
    expect(link).toContainElement(screen.getByText("★★★★★"));
    expect(link).toContainElement(screen.getByText("(128)"));
  });

  it("zero: renders nothing by default", () => {
    const { container } = render(<RatingStars rating={{ average: 0, count: 0 }} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("zero with zeroState=text renders the message, no stars", () => {
    render(<RatingStars rating={{ average: 0, count: 0 }} zeroState="text" />);
    expect(screen.getByText("No reviews yet")).toBeInTheDocument();
    expect(screen.queryByText(/★/)).not.toBeInTheDocument();
  });

  it("absent rating behaves like zero", () => {
    const { container } = render(<RatingStars rating={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("loading: aria-hidden skeleton", () => {
    const { container } = render(<RatingStars rating={rating} loading />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
});

describe("behavior contract", () => {
  it("visual fill rounds to halves; sr text keeps the exact average", () => {
    const { container } = render(<RatingStars rating={{ average: 4.3, count: 10 }} />);
    const fill = container.querySelector('[style*="width"]') as HTMLElement;
    // 4.3 → 4.5 halves → 90%
    expect(fill.style.width).toBe("90%");
    expect(screen.getByText(/rated 4.3 out of 5/i)).toBeInTheDocument();
  });

  it("showAverage renders the visible number", () => {
    render(<RatingStars rating={rating} showAverage locale="en-US" />);
    expect(screen.getByText("4.6")).toBeInTheDocument();
  });

  it("clamps out-of-range averages", () => {
    const { container } = render(<RatingStars rating={{ average: 7, count: 3 }} />);
    const fill = container.querySelector('[style*="width"]') as HTMLElement;
    expect(fill.style.width).toBe("100%");
  });

  it("singular review copy", () => {
    render(<RatingStars rating={{ average: 5, count: 1 }} />);
    expect(screen.getByText(/from 1 review$/i)).toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <RatingStars rating={rating} />
        <RatingStars rating={rating} href="#reviews" showAverage />
        <RatingStars rating={{ average: 0, count: 0 }} zeroState="text" />
        <RatingStars rating={rating} loading />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
