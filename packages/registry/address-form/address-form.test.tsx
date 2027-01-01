import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { AddressForm } from "./address-form";

const countries = [
  { code: "AE", name: "United Arab Emirates" },
  { code: "GB", name: "United Kingdom" },
  { code: "US", name: "United States" },
];

describe("states (context.json)", () => {
  it("default: labeled fields with exact autocomplete tokens", () => {
    render(<AddressForm countries={countries} autocompleteSection="shipping" />);
    expect(screen.getByLabelText("Full name")).toHaveAttribute("autocomplete", "shipping name");
    expect(screen.getByLabelText("Address line 1")).toHaveAttribute("autocomplete", "shipping address-line1");
    expect(screen.getByLabelText(/Address line 2/)).toHaveAttribute("autocomplete", "shipping address-line2");
    expect(screen.getByLabelText("Town or city")).toHaveAttribute("autocomplete", "shipping address-level2");
    expect(screen.getByLabelText(/Postal or ZIP code/)).toHaveAttribute("autocomplete", "shipping postal-code");
    expect(screen.getByLabelText("Country")).toHaveAttribute("autocomplete", "shipping country");
    expect(screen.getByLabelText(/Phone/)).toHaveAttribute("autocomplete", "shipping tel");
  });

  it("optional fields are marked in the label; required ones are not", () => {
    render(<AddressForm countries={countries} />);
    expect(screen.getByLabelText(/Address line 2.*optional/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/State, province or region.*optional/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Postal or ZIP code.*optional/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Full name.*optional/i)).not.toBeInTheDocument();
  });

  it("invalid: error summary (role=alert) + per-field wiring, focus moves to summary", async () => {
    const { rerender } = render(<AddressForm countries={countries} />);
    rerender(
      <AddressForm
        countries={countries}
        errors={{ line1: "Enter your street address", city: "Enter your town or city" }}
      />
    );
    const summary = screen.getByRole("alert");
    expect(summary).toHaveTextContent("There's a problem");
    await waitFor(() => expect(summary).toHaveFocus());
    const line1 = screen.getByLabelText("Address line 1");
    expect(line1).toHaveAttribute("aria-invalid", "true");
    expect(line1).toHaveAccessibleDescription("Enter your street address");
  });

  it("error summary links focus their fields", async () => {
    const user = userEvent.setup();
    render(<AddressForm countries={countries} errors={{ city: "Enter your town or city" }} />);
    await user.click(screen.getByRole("link", { name: "Enter your town or city" }));
    expect(screen.getByLabelText("Town or city")).toHaveFocus();
  });

  it("submitting: aria-disabled submit with busy label, fields read-only", () => {
    render(<AddressForm countries={countries} submitting />);
    const submit = screen.getByRole("button", { name: "Saving…" });
    expect(submit).toHaveAttribute("aria-disabled", "true");
    expect(submit).not.toBeDisabled();
    expect(screen.getByLabelText("Full name")).toHaveAttribute("readonly");
  });

  it("loading: skeleton, no form", () => {
    render(<AddressForm countries={countries} loading />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("assembles and emits the Address on submit (Enter works; values trimmed)", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<AddressForm countries={countries} onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText("Full name"), "  Rahim Rangrez ");
    await user.type(screen.getByLabelText("Address line 1"), "12 Marina Walk");
    await user.type(screen.getByLabelText("Town or city"), "Dubai");
    await user.selectOptions(screen.getByLabelText("Country"), "AE");
    await user.type(screen.getByLabelText(/Phone/), "{Enter}");
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Rahim Rangrez",
      line1: "12 Marina Walk",
      line2: undefined,
      city: "Dubai",
      region: undefined,
      postalCode: undefined,
      countryCode: "AE",
      phone: undefined,
    });
  });

  it("prefills from defaultValue", () => {
    render(
      <AddressForm
        countries={countries}
        defaultValue={{ name: "Maya", line1: "1 High St", city: "London", countryCode: "GB" }}
      />
    );
    expect(screen.getByLabelText("Full name")).toHaveValue("Maya");
    expect(screen.getByLabelText("Country")).toHaveValue("GB");
  });

  it("submit stays enabled with errors present (validation on attempt, not gating)", () => {
    render(<AddressForm countries={countries} errors={{ line1: "Required" }} />);
    expect(screen.getByRole("button", { name: "Save address" })).toBeEnabled();
  });
});

describe("a11y", () => {
  it("zero axe violations (default + invalid)", async () => {
    const { container } = render(
      <>
        <AddressForm countries={countries} />
        <AddressForm countries={countries} errors={{ line1: "Enter your street address" }} />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("second attempt", () => {
  it("the same problems take focus back to the summary", async () => {
    const problems = () => ({ line1: "Enter your street address" });
    const { rerender } = render(<AddressForm countries={countries} errors={problems()} />);
    await waitFor(() => expect(screen.getByRole("alert")).toHaveFocus());
    await userEvent.click(screen.getByRole("button", { name: /save|continue|address/i }));
    expect(screen.getByRole("alert")).not.toHaveFocus();
    rerender(<AddressForm countries={countries} errors={problems()} />);
    expect(screen.getByRole("alert")).toHaveFocus();
  });

  it("an unrelated re-render does not steal focus from a field", async () => {
    const { rerender } = render(<AddressForm countries={countries} errors={{ line1: "Enter your street address" }} />);
    await userEvent.click(screen.getByLabelText("Address line 1"));
    rerender(<AddressForm countries={countries} errors={{ line1: "Enter your street address" }} />);
    expect(screen.getByLabelText("Address line 1")).toHaveFocus();
  });
});
