import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tee } from "@/lib/fixtures";
import { StickyBuyBar } from "./sticky-buy-bar";
import type { StickyBuyBarProps } from "./sticky-buy-bar";

const chosen = tee.variants[0]!;
const soldOut = tee.variants.find((v) => !v.availableForSale)!;

let report: (onScreen: boolean) => void;
beforeEach(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        report = (isIntersecting) => act(() => callback([{ isIntersecting }]));
      }
      observe() {}
      disconnect() {}
    }
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute("style");
});

function Page(props: Partial<StickyBuyBarProps>) {
  const buy = React.useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={buy} tabIndex={-1} data-testid="buy" />
      <StickyBuyBar product={tee} variant={chosen} watch={buy} style={{ position: "fixed" }} {...props} />
    </>
  );
}
const bar = () => screen.getByRole("region", { name: "Quick buy", hidden: true });

describe("states (context.json)", () => {
  it("hidden: inert while the page's own button is on screen", () => {
    render(<Page />);
    report(true);
    expect(bar()).toHaveAttribute("inert");
  });

  it("default: shows the chosen variant and adds it", async () => {
    const onAdd = vi.fn();
    render(<Page onAdd={onAdd} />);
    report(false);
    expect(bar()).not.toHaveAttribute("inert");
    expect(bar()).toHaveTextContent("$35.00");
    expect(bar()).toHaveTextContent("Black / S");
    await userEvent.click(screen.getByRole("button", { name: "Add to cart" }));
    expect(onAdd).toHaveBeenCalledWith(chosen);
  });

  it("needsOptions: leads back to the choice instead of guessing", async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const onAdd = vi.fn();
    render(<Page variant={null} onAdd={onAdd} />);
    report(false);
    await userEvent.click(screen.getByRole("button", { name: "Choose options" }));
    expect(scrollIntoView).toHaveBeenCalled();
    expect(screen.getByTestId("buy")).toHaveFocus();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("outOfStock and loading", () => {
    const { rerender } = render(<Page variant={soldOut} />);
    report(false);
    expect(screen.getByRole("button", { name: "Out of stock" })).toBeDisabled();
    rerender(<Page loading />);
    expect(screen.queryByRole("region", { hidden: true })).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("reserves scroll room while shown and gives it back", () => {
    render(<Page />);
    report(false);
    expect(document.documentElement.style.scrollPaddingBottom).toBe("8px");
    report(true);
    expect(document.documentElement.style.scrollPaddingBottom).toBe("");
  });
});

describe("a11y", () => {
  it("zero axe violations while shown", async () => {
    const { container } = render(<Page />);
    report(false);
    expect(await axe(container)).toHaveNoViolations();
  });
});
