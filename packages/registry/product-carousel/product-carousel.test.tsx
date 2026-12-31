import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it, vi } from "vitest";
import { bottle, cap, tee, tote } from "@/lib/fixtures";
import { ProductCarousel } from "./product-carousel";

const products = [tee, tote, cap, bottle];

/** jsdom has no layout, so say how wide the row and its content are. */
function layout(content: number, visible = 400) {
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(content);
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(visible);
  const scrollBy = vi.fn();
  Element.prototype.scrollBy = scrollBy as never;
  return scrollBy;
}
afterEach(() => vi.restoreAllMocks());

describe("states (context.json)", () => {
  it("default: named section, a list of cards and arrows", () => {
    layout(900);
    render(<ProductCarousel title="Goes well with this" products={products} viewAllHref="/all" />);
    expect(screen.getByRole("region", { name: "Goes well with this" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByRole("link", { name: "View all" })).toHaveAttribute("href", "/all");
    expect(screen.getByRole("button", { name: "Show previous products" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Show more products" })).not.toHaveAttribute("aria-disabled");
  });

  it("fits: no arrows when there is nothing more to see", () => {
    layout(400);
    render(<ProductCarousel title="Row" products={products} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("loading: announced, no links yet", () => {
    layout(900);
    render(<ProductCarousel title="Row" products={[]} loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading products");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders nothing without products", () => {
    const { container } = render(<ProductCarousel title="Row" products={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("behavior contract", () => {
  it("arrows scroll by most of the visible width; ends do nothing", async () => {
    const scrollBy = layout(900);
    render(<ProductCarousel title="Row" products={products} />);
    await userEvent.click(screen.getByRole("button", { name: "Show previous products" }));
    expect(scrollBy).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Show more products" }));
    expect(scrollBy).toHaveBeenCalledWith({ left: 320 });
  });

  it("knows when the end is reached", () => {
    layout(900);
    render(<ProductCarousel title="Row" products={products} />);
    const row = screen.getByRole("list");
    row.scrollLeft = 500;
    fireEvent.scroll(row);
    expect(screen.getByRole("button", { name: "Show more products" })).toHaveAttribute("aria-disabled", "true");
  });

  it("scrolls the other way on right-to-left pages", async () => {
    const scrollBy = layout(900);
    render(<div style={{ direction: "rtl" }}><ProductCarousel title="Row" products={products} /></div>);
    await userEvent.click(screen.getByRole("button", { name: "Show more products" }));
    expect(scrollBy).toHaveBeenCalledWith({ left: -320 });
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    layout(900);
    const { container } = render(<><ProductCarousel title="One" products={products} viewAllHref="/all" /><ProductCarousel title="Two" products={[]} loading /></>);
    expect(await axe(container)).toHaveNoViolations();
  });
});
