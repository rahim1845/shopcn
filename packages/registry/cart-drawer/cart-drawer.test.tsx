import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import type { Cart } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { CartDrawer } from "./cart-drawer";

const cart: Cart = {
  id: "cart_1",
  totalQuantity: 3,
  lines: [
    {
      id: "line_1",
      productId: "prod_tee",
      variantId: "v_black_m",
      title: "Heavyweight Organic Tee",
      variantTitle: "Black / M",
      quantity: 2,
      unitPrice: usd(3500),
      compareAtUnitPrice: usd(4500),
      lineTotal: usd(7000),
    },
    {
      id: "line_2",
      productId: "prod_mug",
      variantId: "v_mug_250",
      title: "Stoneware Mug",
      quantity: 1,
      unitPrice: usd(1800),
      lineTotal: usd(1800),
    },
  ],
  cost: { subtotal: usd(8800), total: usd(8800) },
};

const emptyCart: Cart = { lines: [], totalQuantity: 0, cost: { subtotal: usd(0), total: usd(0) } };

const renderOpen = (props: Partial<React.ComponentProps<typeof CartDrawer>> = {}) =>
  render(
    <CartDrawer
      cart={cart}
      trigger={<button>Open cart</button>}
      onOpenChange={() => {}}
      {...props}
      open
    />
  );

describe("dialog semantics (APG)", () => {
  it("opens from the trigger, labeled by the Cart heading with count", async () => {
    const user = userEvent.setup();
    render(<CartDrawer cart={cart} trigger={<button>Open cart</button>} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Open cart" }));
    expect(screen.getByRole("dialog", { name: "Cart (3)" })).toBeInTheDocument();
  });

  it("Escape closes and focus returns to the trigger", async () => {
    const user = userEvent.setup();
    render(<CartDrawer cart={cart} trigger={<button>Open cart</button>} />);
    const trigger = screen.getByRole("button", { name: "Open cart" });
    await user.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("close button closes the drawer", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderOpen({ onOpenChange });
    await user.click(screen.getByRole("button", { name: "Close cart" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("focus is trapped inside the open dialog", async () => {
    const user = userEvent.setup();
    renderOpen();
    const dialog = screen.getByRole("dialog");
    // Tab far past the number of controls; focus must remain inside.
    for (let i = 0; i < 15; i++) await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});

describe("states (context.json)", () => {
  it("default: lines as a list, subtotal, totals note, checkout CTA", () => {
    renderOpen();
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Subtotal")).toBeInTheDocument();
    expect(screen.getByText("$88.00")).toBeInTheDocument();
    expect(screen.getByText(/calculated at checkout/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Checkout" })).toBeInTheDocument();
    // tax/shipping never faked as $0.00
    expect(screen.queryByText("$0.00")).not.toBeInTheDocument();
  });

  it("sale line prices keep the price component's labels", () => {
    renderOpen();
    expect(screen.getByText(/original price/i)).toBeInTheDocument();
  });

  it("empty: message + continue-shopping close, no checkout", () => {
    renderOpen({ cart: emptyCart });
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue shopping" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Checkout" })).not.toBeInTheDocument();
  });

  it("updating: affected line controls disable politely", () => {
    renderOpen({ updatingLineIds: ["line_1"] });
    expect(
      screen.getByRole("button", { name: "Increase quantity of Heavyweight Organic Tee" })
    ).toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByRole("button", { name: "Increase quantity of Stoneware Mug" })
    ).not.toHaveAttribute("aria-disabled");
  });

  it("loading: skeleton lines, no footer", () => {
    renderOpen({ loading: true });
    expect(screen.getByLabelText("Loading cart")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByRole("button", { name: "Checkout" })).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("quantity controls emit and stop at 1", async () => {
    const user = userEvent.setup();
    const onQuantityChange = vi.fn();
    renderOpen({ onQuantityChange });
    await user.click(screen.getByRole("button", { name: "Increase quantity of Stoneware Mug" }));
    expect(onQuantityChange).toHaveBeenCalledWith("line_2", 2);
    await user.click(screen.getByRole("button", { name: "Decrease quantity of Stoneware Mug" }));
    expect(onQuantityChange).toHaveBeenCalledTimes(1); // qty 1 → no decrease below 1
    await user.click(
      screen.getByRole("button", { name: "Decrease quantity of Heavyweight Organic Tee" })
    );
    expect(onQuantityChange).toHaveBeenCalledWith("line_1", 1);
  });

  it("remove buttons are individually named and emit the line id", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    renderOpen({ onRemove });
    await user.click(screen.getByRole("button", { name: "Remove Stoneware Mug" }));
    expect(onRemove).toHaveBeenCalledWith("line_2");
  });

  it("checkout CTA emits", async () => {
    const user = userEvent.setup();
    const onCheckout = vi.fn();
    renderOpen({ onCheckout });
    await user.click(screen.getByRole("button", { name: "Checkout" }));
    expect(onCheckout).toHaveBeenCalled();
  });
});

describe("a11y", () => {
  it("zero axe violations open with items", async () => {
    renderOpen();
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it("zero axe violations empty and loading", async () => {
    const { unmount } = renderOpen({ cart: emptyCart });
    expect(await axe(document.body)).toHaveNoViolations();
    unmount();
    renderOpen({ loading: true });
    expect(await axe(document.body)).toHaveNoViolations();
  });
});
