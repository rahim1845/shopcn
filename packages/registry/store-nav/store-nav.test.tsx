import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { StoreNav } from "./store-nav";

const links = [
  { label: "Apparel", href: "/apparel" },
  { label: "Home goods", href: "/home" },
];

describe("states (context.json)", () => {
  it("default: labeled nav landmark, logo home link, list links with aria-current", () => {
    render(<StoreNav storeName="Field Supply" links={links} activeHref="/apparel" cartCount={0} />);
    const nav = screen.getByRole("navigation", { name: "Store" });
    expect(within(nav).getByRole("link", { name: "Field Supply" })).toHaveAttribute("href", "/");
    expect(screen.getAllByRole("link", { name: "Apparel" })[0]).toHaveAttribute("aria-current", "page");
  });

  it("cart button name carries the live count; badge is hidden from AT", () => {
    render(<StoreNav storeName="S" cartCount={3} />);
    const cart = screen.getByRole("button", { name: "Cart, 3 items" });
    expect(cart).toBeInTheDocument();
    expect(within(cart).getByText("3")).toHaveAttribute("aria-hidden", "true");
  });

  it("cartUpdated: count change announces politely", () => {
    const { rerender } = render(<StoreNav storeName="S" cartCount={1} />);
    rerender(<StoreNav storeName="S" cartCount={2} />);
    expect(screen.getByRole("status")).toHaveTextContent("Cart updated: 2 items");
  });

  it("mobileMenuOpen: disclosure toggle expands the stacked list", async () => {
    const user = userEvent.setup();
    render(<StoreNav storeName="S" links={links} cartCount={0} />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("cartTrigger slot wins over the built-in button; loading renders skeleton", () => {
    const { rerender } = render(
      <StoreNav storeName="S" cartCount={5} cartTrigger={<button>Custom cart</button>} />
    );
    expect(screen.getByRole("button", { name: "Custom cart" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Cart, 5/ })).not.toBeInTheDocument();
    rerender(<StoreNav storeName="S" loading />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("onCartClick fires from the built-in button", async () => {
    const user = userEvent.setup();
    const onCartClick = vi.fn();
    render(<StoreNav storeName="S" cartCount={2} onCartClick={onCartClick} />);
    await user.click(screen.getByRole("button", { name: "Cart, 2 items" }));
    expect(onCartClick).toHaveBeenCalled();
  });

  it("slots render verbatim", () => {
    render(
      <StoreNav
        storeName="S"
        searchSlot={<div data-testid="search-slot" />}
        accountSlot={<div data-testid="account-slot" />}
      />
    );
    expect(screen.getByTestId("search-slot")).toBeInTheDocument();
    expect(screen.getByTestId("account-slot")).toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(
      <StoreNav storeName="Field Supply" links={links} activeHref="/apparel" cartCount={3} />
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
