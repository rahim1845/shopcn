import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { ExpressCheckoutButtons } from "./express-checkout-buttons";

describe("states (context.json)", () => {
  it("default: labeled group, wallet nodes verbatim, divider text", () => {
    render(
      <ExpressCheckoutButtons
        wallets={[<button key="a">Mock Wallet SDK Button</button>]}
        fallbackWallets={[{ id: "shop", label: "Shop Pay (placeholder)" }]}
      />
    );
    expect(screen.getByRole("group", { name: "Express checkout" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mock Wallet SDK Button" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Shop Pay (placeholder)" })).toBeInTheDocument();
    expect(screen.getByText("or")).toBeInTheDocument();
  });

  it("single wallet spans full width (single column class)", () => {
    render(<ExpressCheckoutButtons fallbackWallets={[{ id: "one", label: "Wallet" }]} />);
    expect(screen.getByRole("group").className).toContain("grid-cols-1");
  });

  it("empty: renders NOTHING at all", () => {
    const { container } = render(<ExpressCheckoutButtons wallets={[]} fallbackWallets={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("loading: busy skeleton", () => {
    render(<ExpressCheckoutButtons loading />);
    expect(screen.getByRole("group", { name: "Express checkout" })).toHaveAttribute("aria-busy", "true");
  });

  it("divider can be hidden", () => {
    render(<ExpressCheckoutButtons fallbackWallets={[{ id: "x", label: "W" }]} showDivider={false} />);
    expect(screen.queryByText("or")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("fallback buttons emit their id via onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ExpressCheckoutButtons fallbackWallets={[{ id: "shop", label: "Shop Pay", onClick }]} />);
    await user.click(screen.getByRole("button", { name: "Shop Pay" }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(
      <ExpressCheckoutButtons
        wallets={[<button key="a">Wallet A</button>]}
        fallbackWallets={[{ id: "b", label: "Wallet B" }]}
      />
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
