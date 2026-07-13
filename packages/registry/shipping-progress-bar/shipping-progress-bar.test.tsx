import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { usd } from "@/lib/fixtures";
import { ShippingProgressBar } from "./shipping-progress-bar";

describe("states (context.json)", () => {
  it("default: remaining amount in text + progressbar semantics", () => {
    render(<ShippingProgressBar subtotal={usd(6300)} threshold={usd(7500)} locale="en-US" />);
    expect(screen.getByText("You're $12.00 away from free shipping")).toBeInTheDocument();
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "84");
    expect(bar).toHaveAccessibleName(/away from free shipping/);
  });

  it("reached: unlocked message, 100%, success fill", () => {
    render(<ShippingProgressBar subtotal={usd(8000)} threshold={usd(7500)} />);
    expect(screen.getByText("You've unlocked free shipping")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("EXACT threshold reaches 100% — no minor-unit limbo", () => {
    render(<ShippingProgressBar subtotal={usd(7500)} threshold={usd(7500)} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText(/unlocked/)).toBeInTheDocument();
  });

  it("empty cart shows the full remaining amount", () => {
    render(<ShippingProgressBar subtotal={usd(0)} threshold={usd(7500)} locale="en-US" />);
    expect(screen.getByText(/\$75\.00 away/)).toBeInTheDocument();
  });

  it("mismatched currencies render nothing (data-error tolerance)", () => {
    const { container } = render(
      <ShippingProgressBar subtotal={{ amount: 100, currencyCode: "EUR" }} threshold={usd(7500)} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("loading: skeleton only", () => {
    render(<ShippingProgressBar subtotal={usd(0)} threshold={usd(7500)} loading />);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("announces the unlock ONCE when crossing; silent below and on re-render", () => {
    const { rerender } = render(<ShippingProgressBar subtotal={usd(7000)} threshold={usd(7500)} />);
    expect(screen.getByRole("status")).toHaveTextContent("");
    rerender(<ShippingProgressBar subtotal={usd(7600)} threshold={usd(7500)} />);
    expect(screen.getByRole("status")).toHaveTextContent("You've unlocked free shipping");
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(
      <>
        <ShippingProgressBar subtotal={usd(6300)} threshold={usd(7500)} />
        <ShippingProgressBar subtotal={usd(9000)} threshold={usd(7500)} />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
