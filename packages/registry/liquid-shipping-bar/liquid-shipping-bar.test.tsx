import { render, screen, waitFor } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { usd } from "@/lib/fixtures";
import { LiquidShippingBar } from "./liquid-shipping-bar";

describe("states (context.json)", () => {
  it("default: value and the missing amount in words", () => {
    render(<LiquidShippingBar subtotal={usd(2500)} threshold={usd(7500)} />);
    expect(screen.getByRole("progressbar", { name: "You're $50.00 away from free shipping" })).toHaveAttribute("aria-valuenow", "33");
  });
  it("unlocked: announced once, only when crossing", () => {
    const { rerender } = render(<LiquidShippingBar subtotal={usd(7500)} threshold={usd(7500)} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    rerender(<LiquidShippingBar subtotal={usd(1000)} threshold={usd(7500)} />);
    rerender(<LiquidShippingBar subtotal={usd(8000)} threshold={usd(7500)} />);
    expect(screen.getByRole("status")).toHaveTextContent("You've unlocked free shipping");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });
  it("loading: skeleton only", () => {
    render(<LiquidShippingBar subtotal={usd(0)} threshold={usd(7500)} loading />);
    expect(screen.queryByRole("progressbar")).toBeNull();
  });
});

describe("behavior", () => {
  it("shows nothing for two currencies or no threshold", () => {
    const { container, rerender } = render(<LiquidShippingBar subtotal={{ amount: 10, currencyCode: "EUR" }} threshold={usd(7500)} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<LiquidShippingBar subtotal={usd(10)} threshold={usd(0)} />);
    expect(container).toBeEmptyDOMElement();
  });
  it("the level moves to the new value and settles there", async () => {
    const { rerender } = render(<LiquidShippingBar subtotal={usd(0)} threshold={usd(100)} />);
    rerender(<LiquidShippingBar subtotal={usd(50)} threshold={usd(100)} />);
    const level = () => screen.getByRole("progressbar").style.getPropertyValue("--level");
    expect(level()).toBe("0.00%");
    await waitFor(() => expect(level()).toBe("50.00%"), { timeout: 3000 });
  });
});

it("a11y: no violations", async () => {
  const { container } = render(<LiquidShippingBar subtotal={usd(2500)} threshold={usd(7500)} />);
  expect(await axe(container)).toHaveNoViolations();
});
