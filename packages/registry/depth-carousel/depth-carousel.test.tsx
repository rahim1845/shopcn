import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it, vi } from "vitest";
import { bottle, cap, tee, tote } from "@/lib/fixtures";
import { DepthCarousel } from "./depth-carousel";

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

const products = [tote, tee, cap, bottle];

describe("states (context.json)", () => {
  it("default: named section, list of links, position in words", () => {
    layout();
    render(<DepthCarousel label="New this week" products={products} />);
    expect(screen.getByRole("region", { name: "New this week" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByRole("status")).toHaveTextContent("1 of 4");
    expect(screen.getByRole("button", { name: "Previous product" })).toHaveAttribute("aria-disabled", "true");
  });
  it("loading: says so", () => {
    render(<DepthCarousel label="New" products={[]} loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading products");
  });
});

describe("behavior", () => {
  it("next scrolls by one card; the position follows the scroll", async () => {
    let at = 0;
    const scrollBy = layout(() => at);
    render(<DepthCarousel label="New" products={products} />);
    await userEvent.click(screen.getByRole("button", { name: "Next product" }));
    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ behavior: "smooth" }));
    at = 200;
    fireEvent.scroll(screen.getByRole("list"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("3 of 4"));
  });
  it("a side card comes forward first; the front card opens its page", () => {
    const scrollBy = layout();
    render(<DepthCarousel label="New" products={products} />);
    const [front, side] = screen.getAllByRole("link");
    expect(fireEvent.click(side!)).toBe(false);
    expect(scrollBy).toHaveBeenCalled();
    expect(fireEvent.click(front!)).toBe(true);
  });
  it("turns cards by distance, and not at all with intensity none", async () => {
    layout();
    const { rerender } = render(<DepthCarousel label="New" products={products} />);
    const second = screen.getAllByRole("link")[1]!;
    await waitFor(() => expect(second.style.transform).toContain("rotateY(-24deg)"));
    rerender(<DepthCarousel label="New" products={products} intensity="none" />);
    await waitFor(() => expect(second.style.transform).toBe(""));
  });
});

it("a11y: no violations", async () => {
  layout();
  const { container } = render(<DepthCarousel label="New" products={products} />);
  expect(await axe(container)).toHaveNoViolations();
});
