import { act, fireEvent, render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroCarousel } from "./hero-carousel";

/** jsdom has no layout: each item is 100 wide and the row starts at the first. */
function layout(scrolled = () => 0) {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const row = this.parentElement?.className.includes("snap-mandatory");
    const at = row ? [...this.parentElement!.children].indexOf(this) * 100 - scrolled() : 0;
    return { left: at, top: at, width: 100, height: 100, right: at + 100, bottom: at + 100, x: at, y: at, toJSON() {} } as DOMRect;
  });
  const scrollBy = vi.fn();
  Element.prototype.scrollBy = scrollBy as never;
  return scrollBy;
}
afterEach(() => vi.restoreAllMocks());

const slides = ["One", "Two", "Three"].map((title) => ({ id: title, title, cta: `Shop ${title}`, href: `/${title}`, image: { src: `/${title}.webp`, alt: title } }));

describe("states (context.json)", () => {
  it("default: carousel and slides have names, no stop button", () => {
    layout();
    render(<HeroCarousel label="Featured" slides={slides} />);
    expect(screen.getByRole("region", { name: "Featured" })).toHaveAttribute("aria-roledescription", "carousel");
    expect(screen.getByRole("group", { name: "1 of 3" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /automatic/ })).toBeNull();
  });
  it("singleSlide: no controls", () => {
    render(<HeroCarousel label="Featured" slides={slides.slice(0, 1)} autoPlayMs={5000} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("loading: skeleton only", () => {
    render(<HeroCarousel label="Featured" slides={slides} loading />);
    expect(screen.queryByRole("region")).toBeNull();
  });
});

describe("automatic", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  it("moves on by itself, at least four seconds apart", () => {
    const scrollBy = layout();
    render(<HeroCarousel label="Featured" slides={slides} autoPlayMs={100} />);
    act(() => void vi.advanceTimersByTime(3900));
    expect(scrollBy).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(200));
    expect(scrollBy).toHaveBeenCalledTimes(1);
  });
  it("waits while focus is inside, and can be stopped", () => {
    const scrollBy = layout();
    render(<HeroCarousel label="Featured" slides={slides} autoPlayMs={5000} />);
    const link = screen.getByRole("link", { name: "Shop One" });
    act(() => link.focus());
    act(() => void vi.advanceTimersByTime(20000));
    expect(scrollBy).not.toHaveBeenCalled();
    act(() => link.blur());
    fireEvent.click(screen.getByRole("button", { name: "Stop automatic slides" }));
    act(() => void vi.advanceTimersByTime(20000));
    expect(scrollBy).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Start automatic slides" })).toBeInTheDocument();
  });
  it("stops for good once someone moves it", () => {
    const scrollBy = layout();
    render(<HeroCarousel label="Featured" slides={slides} autoPlayMs={5000} />);
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    act(() => void vi.advanceTimersByTime(20000));
    expect(scrollBy).toHaveBeenCalledTimes(1);
  });
  it("never starts with intensity none", () => {
    layout();
    render(<HeroCarousel label="Featured" slides={slides} autoPlayMs={5000} intensity="none" />);
    expect(screen.queryByRole("button", { name: /automatic/ })).toBeNull();
  });
});

it("a11y: no violations", async () => {
  const { container } = render(<HeroCarousel label="Featured" slides={slides} autoPlayMs={5000} />);
  expect(await axe(container)).toHaveNoViolations();
});
