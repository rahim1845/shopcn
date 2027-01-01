import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { tee } from "@/lib/fixtures";
import { StockIndicator } from "./stock-indicator";

const inStock = tee.variants.find((v) => v.id === "v_black_s")!;
const lowStock = tee.variants.find((v) => v.id === "v_black_m")!; // qty 3
const oos = tee.variants.find((v) => v.id === "v_clay_s")!;

describe("states (context.json)", () => {
  it("default: in stock with success dot + text", () => {
    render(<StockIndicator variant={inStock} />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("In stock");
    expect(status.querySelector(".bg-success")).toBeInTheDocument();
  });

  it("lowStock: REAL count from the variant only", () => {
    render(<StockIndicator variant={lowStock} />);
    expect(screen.getByRole("status")).toHaveTextContent("Only 3 left");
  });

  it("lowStock without quantity data shows NO invented number", () => {
    render(<StockIndicator status="low_stock" />);
    expect(screen.getByRole("status")).toHaveTextContent("Low stock");
    expect(screen.getByRole("status").textContent).not.toMatch(/\d/);
  });

  it("outOfStock: muted text, not an error treatment", () => {
    render(<StockIndicator variant={oos} />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Out of stock");
    expect(status.className).toContain("muted");
  });

  it("backorder/preorder show locale-formatted expected dates", () => {
    render(
      <StockIndicator status="preorder" expectedDate="2026-08-01T00:00:00Z" locale="en-US" />
    );
    expect(screen.getByRole("status")).toHaveTextContent("Available for preorder");
    const time = screen.getByText(/Expected/);
    expect(time).toHaveAttribute("dateTime", "2026-08-01T00:00:00Z");
  });

  it("loading skeleton; nothing at all without input", () => {
    const { container, rerender } = render(<StockIndicator loading />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    rerender(<StockIndicator />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("behavior contract", () => {
  it("variant prop wins over explicit status", () => {
    render(<StockIndicator variant={oos} status="in_stock" />);
    expect(screen.getByRole("status")).toHaveTextContent("Out of stock");
  });

  it("availableForSale=false without stockStatus derives out_of_stock", () => {
    render(<StockIndicator variant={{ ...inStock, availableForSale: false, stockStatus: undefined }} />);
    expect(screen.getByRole("status")).toHaveTextContent("Out of stock");
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <StockIndicator variant={inStock} />
        <StockIndicator variant={lowStock} />
        <StockIndicator variant={oos} />
        <StockIndicator status="backorder" expectedDate="2026-08-01T00:00:00Z" />
        <StockIndicator loading />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("bad data", () => {
  it("an unreadable expected date is left out", () => {
    const { container } = render(<StockIndicator status="backorder" expectedDate="soon" />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(container.querySelector("time")).toBeNull();
  });
});
