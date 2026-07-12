import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { ProductBadge } from "./product-badge";

describe("states (context.json)", () => {
  it("renders text with intent classes per state", () => {
    const { rerender } = render(<ProductBadge>New</ProductBadge>);
    expect(screen.getByText("New")).toBeInTheDocument();
    rerender(<ProductBadge intent="sale">-30%</ProductBadge>);
    expect(screen.getByText("-30%").className).toContain("price-sale");
    rerender(<ProductBadge intent="warning">Low stock</ProductBadge>);
    expect(screen.getByText("Low stock").className).toContain("warning");
    rerender(<ProductBadge intent="success">Back in stock</ProductBadge>);
    expect(screen.getByText("Back in stock").className).toContain("success");
  });

  it("renders NOTHING when empty — no colored dots", () => {
    const { container } = render(<ProductBadge intent="sale">{""}</ProductBadge>);
    expect(container).toBeEmptyDOMElement();
  });

  it("loading: aria-hidden skeleton", () => {
    const { container } = render(<ProductBadge loading>New</ProductBadge>);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByText("New")).not.toBeInTheDocument();
  });

  it("is never interactive", () => {
    render(<ProductBadge>New</ProductBadge>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("New").tagName).toBe("SPAN");
    expect(screen.getByText("New")).not.toHaveAttribute("tabindex");
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(
      <p>
        <ProductBadge>New</ProductBadge>
        <ProductBadge intent="sale">-30%</ProductBadge>
        <ProductBadge intent="warning">Low stock</ProductBadge>
        <ProductBadge loading>x</ProductBadge>
      </p>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
