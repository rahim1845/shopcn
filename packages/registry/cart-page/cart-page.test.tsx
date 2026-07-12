import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import type { Cart } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { CartPage } from "./cart-page";

const cart: Cart = {
  id: "cart_1",
  totalQuantity: 3,
  lines: [
    { id: "l1", productId: "p1", variantId: "v1", title: "Heavyweight Organic Tee", variantTitle: "Black / M", quantity: 2, unitPrice: usd(3500), lineTotal: usd(7000) },
    { id: "l2", productId: "p2", variantId: "v2", title: "Stoneware Mug", quantity: 1, unitPrice: usd(1800), lineTotal: usd(1800) },
  ],
  cost: { subtotal: usd(8800), total: usd(8800) },
};

const emptyCart: Cart = { lines: [], totalQuantity: 0, cost: { subtotal: usd(0), total: usd(0) } };

describe("states (context.json)", () => {
  it("default: heading with count, labeled list, summary, totals note, CTA", () => {
    render(<CartPage cart={cart} onCheckout={() => {}} locale="en-US" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Your cart (3 items)");
    expect(within(screen.getByRole("list", { name: "Cart items" })).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("group", { name: "Order summary" })).toBeInTheDocument();
    // summary shows the pending rows AND the page shows the note
    expect(screen.getAllByText(/calculated at checkout/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole("button", { name: "Checkout" })).toBeInTheDocument();
  });

  it("empty: message + continue link, no summary or CTA", () => {
    render(<CartPage cart={emptyCart} continueHref="/shop" />);
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue shopping" })).toHaveAttribute("href", "/shop");
    expect(screen.queryByRole("group", { name: "Order summary" })).not.toBeInTheDocument();
    expect(screen.queryByText("Checkout")).not.toBeInTheDocument();
  });

  it("updating: targeted line controls disabled", () => {
    render(<CartPage cart={cart} updatingLineIds={["l1"]} />);
    expect(screen.getByRole("button", { name: "Increase quantity of Heavyweight Organic Tee" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Increase quantity of Stoneware Mug" })).not.toHaveAttribute("aria-disabled");
  });

  it("loading: skeletons, no CTA, no amounts", () => {
    render(<CartPage cart={emptyCart} loading />);
    expect(screen.queryByText("Checkout")).not.toBeInTheDocument();
    expect(screen.queryByText(/\$\d/)).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("checkoutHref renders a link that wins over onCheckout", () => {
    render(<CartPage cart={cart} checkoutHref="/checkout" onCheckout={() => {}} />);
    expect(screen.getByRole("link", { name: "Checkout" })).toHaveAttribute("href", "/checkout");
    expect(screen.queryByRole("button", { name: "Checkout" })).not.toBeInTheDocument();
  });

  it("delegates edits to line-item and emits upward", async () => {
    const user = userEvent.setup();
    const onQuantityChange = vi.fn();
    const onRemove = vi.fn();
    render(<CartPage cart={cart} onQuantityChange={onQuantityChange} onRemove={onRemove} />);
    await user.click(screen.getByRole("button", { name: "Increase quantity of Stoneware Mug" }));
    expect(onQuantityChange).toHaveBeenCalledWith("l2", 2);
    await user.click(screen.getByRole("button", { name: "Remove Stoneware Mug" }));
    expect(onRemove).toHaveBeenCalledWith("l2");
  });

  it("renders the promo slot verbatim", () => {
    render(<CartPage cart={cart} promoSlot={<div data-testid="promo-slot" />} />);
    expect(screen.getByTestId("promo-slot")).toBeInTheDocument();
  });

  it("summary announces changes (live region present)", () => {
    render(<CartPage cart={cart} />);
    expect(screen.getByRole("group", { name: "Order summary" })).toHaveAttribute("aria-live", "polite");
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <CartPage cart={cart} onCheckout={() => {}} />
        <CartPage cart={emptyCart} />
        <CartPage cart={emptyCart} loading />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
