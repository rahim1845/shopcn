import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { CheckoutSteps } from "./checkout-steps";

const steps = [
  { id: "info", label: "Information", href: "/checkout/info" },
  { id: "shipping", label: "Shipping", href: "/checkout/shipping" },
  { id: "payment", label: "Payment" },
];

describe("states (context.json)", () => {
  it("default: labeled nav, ordered list, aria-current on the active step", () => {
    render(<CheckoutSteps steps={steps} currentStepId="shipping" />);
    const nav = screen.getByRole("navigation", { name: "Checkout progress" });
    const items = within(nav).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0]).not.toHaveAttribute("aria-current");
  });

  it("completed steps are links with a completed suffix; future steps inert", () => {
    render(<CheckoutSteps steps={steps} currentStepId="shipping" />);
    const back = screen.getByRole("link", { name: /information.*completed/i });
    expect(back).toHaveAttribute("href", "/checkout/info");
    // future step is not interactive
    expect(screen.queryByRole("link", { name: /payment/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /payment/i })).not.toBeInTheDocument();
  });

  it("firstStep: nothing completed", () => {
    render(<CheckoutSteps steps={steps} currentStepId="info" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("onNavigate turns completed steps into buttons when no href", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const noHref = steps.map(({ id, label }) => ({ id, label }));
    render(<CheckoutSteps steps={noHref} currentStepId="payment" onNavigate={onNavigate} />);
    await user.click(screen.getByRole("button", { name: /shipping.*completed/i }));
    expect(onNavigate).toHaveBeenCalledWith("shipping");
  });

  it("loading: busy skeleton without steps", () => {
    render(<CheckoutSteps steps={steps} currentStepId="info" loading />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(
      <>
        <CheckoutSteps steps={steps} currentStepId="shipping" />
        <CheckoutSteps steps={steps} currentStepId="info" labels={{ nav: "Progress (first)" }} />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
