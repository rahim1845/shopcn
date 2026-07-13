import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import type { Order } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { OrderConfirmation } from "./order-confirmation";

const order: Order = {
  id: "order_1",
  orderNumber: "#1042",
  createdAt: "2026-07-10T14:32:00Z",
  status: "processing",
  lines: [
    { id: "l1", productId: "p", variantId: "v", title: "Heavyweight Tee", variantTitle: "Moss / M", quantity: 2, unitPrice: usd(3500), lineTotal: usd(7000) },
  ],
  cost: { subtotal: usd(7000), shipping: usd(500), tax: usd(560), total: usd(8060) },
  shippingAddress: { name: "Rahim", line1: "12 Marina Walk", city: "Dubai", countryCode: "AE" },
  shippingMethod: { id: "std", label: "Standard", price: usd(500), estimatedDelivery: "2–4 business days" },
};

describe("states (context.json)", () => {
  it("default: h1 confirmation, order number, email note, composed sections", () => {
    render(
      <OrderConfirmation order={order} confirmationEmail="rahim@example.com" locale="en-US" />
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/order is confirmed/i);
    expect(screen.getByText("Order #1042")).toBeInTheDocument();
    expect(screen.getByText(/sent to rahim@example.com/)).toBeInTheDocument();
    expect(screen.getByText("12 Marina Walk")).toBeInTheDocument();
    expect(screen.getByText(/Standard — 2–4 business days/)).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Order summary" })).toBeInTheDocument();
    expect(screen.getByText("$80.60")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue shopping" })).toBeInTheDocument();
  });

  it("items are read-only line items (no quantity buttons)", () => {
    render(<OrderConfirmation order={order} />);
    expect(screen.getByText("Qty 2")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /increase quantity/i })).not.toBeInTheDocument();
  });

  it("minimal: digital order without address/method still confirms", () => {
    render(
      <OrderConfirmation
        order={{ ...order, shippingAddress: undefined, shippingMethod: undefined }}
      />
    );
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.queryByText("Shipping address")).not.toBeInTheDocument();
  });

  it("loading skeleton; children slot renders", () => {
    const { rerender } = render(<OrderConfirmation order={order} loading />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    rerender(
      <OrderConfirmation order={order}>
        <div data-testid="tracking-slot" />
      </OrderConfirmation>
    );
    expect(screen.getByTestId("tracking-slot")).toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(
      <OrderConfirmation order={order} confirmationEmail="r@example.com" />
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
