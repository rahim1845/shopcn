import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import type { CostBreakdown } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { OrderSummary } from "./order-summary";

const pendingCost: CostBreakdown = {
  subtotal: usd(8800),
  discounts: [{ code: "SUMMER10", label: "Summer sale", amount: usd(880) }],
  total: usd(7920),
};

const completeCost: CostBreakdown = {
  subtotal: usd(8800),
  shipping: usd(500),
  tax: usd(704),
  total: usd(10004),
};

describe("states (context.json)", () => {
  it("default: absent shipping/tax show pending text, never $0.00", () => {
    render(<OrderSummary cost={pendingCost} locale="en-US" />);
    expect(screen.getAllByText("Calculated at checkout")).toHaveLength(2);
    expect(screen.queryByText("$0.00")).not.toBeInTheDocument();
  });

  it("complete: full breakdown, no pending text", () => {
    render(<OrderSummary cost={completeCost} locale="en-US" />);
    expect(screen.queryByText("Calculated at checkout")).not.toBeInTheDocument();
    expect(screen.getByText("$5.00")).toBeInTheDocument();
    expect(screen.getByText("$7.04")).toBeInTheDocument();
    expect(screen.getByText("$100.04")).toBeInTheDocument();
  });

  it("discounted: one row per discount with code and negative amount", () => {
    render(<OrderSummary cost={pendingCost} locale="en-US" />);
    expect(screen.getByText("SUMMER10")).toBeInTheDocument();
    expect(screen.getByText("-$8.80")).toBeInTheDocument();
  });

  it("loading: aria-busy skeletons without amounts", () => {
    render(<OrderSummary cost={pendingCost} loading locale="en-US" />);
    const group = screen.getByRole("group", { name: "Order summary" });
    expect(group).toHaveAttribute("aria-busy", "true");
    expect(group.textContent).not.toMatch(/\$/);
  });
});

describe("behavior contract", () => {
  it("uses dl semantics inside a labeled group", () => {
    render(<OrderSummary cost={completeCost} locale="en-US" />);
    const group = screen.getByRole("group", { name: "Order summary" });
    expect(group.querySelector("dl")).toBeInTheDocument();
    expect(within(group).getByText("Total")).toBeInTheDocument();
  });

  it("performs no arithmetic — renders the given total verbatim", () => {
    const lying: CostBreakdown = { subtotal: usd(100), total: usd(999999) };
    render(<OrderSummary cost={lying} locale="en-US" />);
    expect(screen.getByText("$9,999.99")).toBeInTheDocument();
  });

  it("announceChanges adds a polite live region; static otherwise", () => {
    const { rerender } = render(<OrderSummary cost={pendingCost} announceChanges />);
    expect(screen.getByRole("group")).toHaveAttribute("aria-live", "polite");
    rerender(<OrderSummary cost={pendingCost} />);
    expect(screen.getByRole("group")).not.toHaveAttribute("aria-live");
  });

  it("optional visible heading via showHeading", () => {
    render(<OrderSummary cost={pendingCost} showHeading />);
    expect(screen.getByText("Order summary")).toBeVisible();
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <OrderSummary cost={pendingCost} locale="en-US" />
        <OrderSummary cost={completeCost} showHeading locale="en-US" />
        <OrderSummary cost={pendingCost} loading />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
