import type * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { GlassNav } from "./glass-nav";

const links = [{ label: "New", href: "/new", current: true }, { label: "Sale", href: "/sale" }];

describe("states (context.json)", () => {
  it("default: named navigation, current page, cart with a count", () => {
    render(<GlassNav brand="Fieldwork" links={links} cartCount={2} />);
    expect(screen.getByRole("navigation", { name: "Store" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "New" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Sale" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Cart, 2 items" })).toHaveAttribute("href", "/cart");
  });
  it("emptyCart: says so, shows no number", () => {
    render(<GlassNav brand="Fieldwork" links={links} />);
    expect(screen.getByRole("link", { name: "Cart, empty" })).toHaveTextContent("");
  });
  it("loading: skeleton only", () => {
    render(<GlassNav brand="Fieldwork" links={links} loading />);
    expect(screen.queryByRole("link")).toBeNull();
  });
});

describe("behavior", () => {
  it("the highlight follows focus and returns to the current page", () => {
    render(<GlassNav brand="Fieldwork" links={links} />);
    const sale = screen.getByRole("link", { name: "Sale" });
    act(() => sale.focus());
    expect(sale.closest("li")).toHaveAttribute("data-active", "true");
    act(() => sale.blur());
    expect(screen.getByRole("link", { name: "New" }).closest("li")).toHaveAttribute("data-active", "true");
  });
  it("lets the store open a drawer instead", async () => {
    const onCartClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    render(<GlassNav brand="Fieldwork" links={links} onCartClick={onCartClick} />);
    await userEvent.click(screen.getByRole("link", { name: "Cart, empty" }));
    expect(onCartClick).toHaveBeenCalledTimes(1);
  });
});

it("a11y: no violations", async () => {
  const { container } = render(<GlassNav brand="Fieldwork" links={links} cartCount={2} />);
  expect(await axe(container)).toHaveNoViolations();
});
