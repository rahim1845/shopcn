import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { PaymentMethodSelector } from "./payment-method-selector";
import type { PaymentMethodOption } from "./payment-method-selector";

const methods: PaymentMethodOption[] = [
  { id: "card", label: "Card", description: "Visa, Mastercard, Amex", detail: <div data-testid="psp-slot">PSP elements mount here</div> },
  { id: "cod", label: "Cash on delivery", description: "Pay when it arrives" },
  { id: "bank", label: "Bank transfer", description: "Unavailable in your region", disabled: true },
];

describe("states (context.json)", () => {
  it("default: fieldset, native radios, selected method's detail revealed", () => {
    render(<PaymentMethodSelector methods={methods} selectedId="card" />);
    expect(screen.getByRole("group", { name: "Payment method" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /^card/i })).toBeChecked();
    expect(screen.getByTestId("psp-slot")).toBeInTheDocument();
  });

  it("collapsed: no selection → no detail rendered", () => {
    render(<PaymentMethodSelector methods={methods} />);
    expect(screen.queryByTestId("psp-slot")).not.toBeInTheDocument();
  });

  it("detail hides when another method is selected", () => {
    render(<PaymentMethodSelector methods={methods} selectedId="cod" />);
    expect(screen.queryByTestId("psp-slot")).not.toBeInTheDocument();
  });

  it("disabledOption: visible, natively disabled, reason readable", () => {
    render(<PaymentMethodSelector methods={methods} selectedId="card" />);
    const bank = screen.getByRole("radio", { name: /bank transfer.*unavailable in your region/i });
    expect(bank).toBeDisabled();
  });

  it("loading skeletons; empty methods render nothing", () => {
    const { container, rerender } = render(<PaymentMethodSelector methods={methods} loading />);
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    rerender(<PaymentMethodSelector methods={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("behavior contract", () => {
  it("selection emits (controlled); no payment inputs exist in the component", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<PaymentMethodSelector methods={methods} selectedId="card" onSelect={onSelect} />);
    await user.click(screen.getByRole("radio", { name: /cash on delivery/i }));
    expect(onSelect).toHaveBeenCalledWith("cod");
    // structural PCI boundary: only radios, no text inputs
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <PaymentMethodSelector methods={methods} selectedId="card" />
        <PaymentMethodSelector methods={methods} labels={{ legend: "Payment (collapsed)" }} />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
