import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { LiquidAddToCart } from "./liquid-add-to-cart";

describe("states (context.json)", () => {
  it("default: one button, no cart link yet", () => {
    render(<LiquidAddToCart count={0} cartHref="/cart" />);
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeEnabled();
    expect(screen.queryByRole("link")).toBeNull();
  });
  it("inCart: the drop is a link that says how many", () => {
    const { rerender } = render(<LiquidAddToCart count={1} cartHref="/cart" />);
    expect(screen.getByRole("link", { name: "Open cart, 1 item" })).toHaveAttribute("href", "/cart");
    rerender(<LiquidAddToCart count={2} cartHref="/cart" />);
    expect(screen.getByRole("link", { name: "Open cart, 2 items" })).toBeInTheDocument();
  });
  it("busy: ignores more presses, then announces the new count", async () => {
    let finish = () => {};
    const onAdd = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(<LiquidAddToCart count={1} onAdd={onAdd} />);
    await userEvent.dblClick(screen.getByRole("button"));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Adding…" })).toHaveAttribute("aria-disabled", "true");
    await act(async () => finish());
    expect(screen.getByRole("status")).toHaveTextContent("Added. 2 in your cart");
  });
  it("error: says so and can be tried again", async () => {
    render(<LiquidAddToCart count={0} onAdd={() => Promise.reject(new Error("offline"))} />);
    await userEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Please try again"));
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeEnabled();
  });
  it("soldOut and loading: nothing to press", () => {
    const { rerender } = render(<LiquidAddToCart count={0} soldOut />);
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
    rerender(<LiquidAddToCart count={0} loading />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("motion", () => {
  const split = (c: HTMLElement) => c.querySelector<HTMLElement>(".relative")!.style.getPropertyValue("--split");
  it("rests open when the page starts with items, and moves for a new one", async () => {
    const { container, rerender } = render(<LiquidAddToCart count={1} />);
    expect(Number(split(container))).toBe(1);
    rerender(<LiquidAddToCart count={2} />);
    await waitFor(() => expect(Number(split(container))).toBeLessThan(1));
    await waitFor(() => expect(Number(split(container))).toBe(1), { timeout: 3000 });
  });
  it("none: jumps straight to the end and uses no filter", () => {
    const { container, rerender } = render(<LiquidAddToCart count={0} intensity="none" />);
    rerender(<LiquidAddToCart count={1} intensity="none" />);
    expect(Number(split(container))).toBe(1);
    expect(container.innerHTML).not.toContain("url(#");
  });
});

it("a11y: no violations", async () => {
  const { container } = render(<LiquidAddToCart count={2} cartHref="/cart" />);
  expect(await axe(container)).toHaveNoViolations();
});
