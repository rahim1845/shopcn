import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { mug, tee } from "@/lib/fixtures";
import { ProductGrid } from "./product-grid";

describe("states (context.json)", () => {
  it("default: labeled list with one card per product + count", () => {
    render(<ProductGrid products={[tee, mug]} totalCount={2} locale="en-US" />);
    const list = screen.getByRole("list", { name: "Products" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("2 products")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: tee.title })).toBeInTheDocument();
  });

  it("empty: message + action slot, no list", () => {
    render(
      <ProductGrid products={[]} emptyAction={<button>Clear filters</button>} />
    );
    expect(screen.getByText("No products found.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("loading: aria-busy container with skeleton items, no links", () => {
    const { container } = render(<ProductGrid products={[]} loading skeletonCount={4} />);
    expect(container.firstElementChild).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("column props map to grid classes", () => {
    render(
      <ProductGrid products={[tee]} columns={{ mobile: 1, desktop: 4 }} />
    );
    const list = screen.getByRole("list");
    expect(list.className).toContain("grid-cols-1");
    expect(list.className).toContain("md:grid-cols-4");
  });

  it("forwards hrefBase to cards", () => {
    render(<ProductGrid products={[tee]} hrefBase="/shop" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/shop/heavyweight-organic-tee");
  });

  it("singular count copy", () => {
    render(<ProductGrid products={[tee]} totalCount={1} />);
    expect(screen.getByText("1 product")).toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <ProductGrid products={[tee, mug]} totalCount={2} />
        <ProductGrid products={[]} emptyAction={<button>Browse all</button>} />
        <ProductGrid products={[]} loading skeletonCount={2} />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
