import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import * as React from "react";
import { QuantityStepper } from "./quantity-stepper";

function Controlled(props: { min?: number; max?: number; onChange?: (n: number) => void }) {
  const [value, setValue] = React.useState(2);
  return (
    <QuantityStepper
      value={value}
      min={props.min}
      max={props.max}
      onChange={(n) => {
        setValue(n);
        props.onChange?.(n);
      }}
    />
  );
}

describe("states (context.json)", () => {
  it("default: labeled spinbutton with value semantics", () => {
    render(<QuantityStepper value={2} min={1} max={5} />);
    const field = screen.getByRole("spinbutton", { name: "Quantity" });
    expect(field).toHaveAttribute("aria-valuenow", "2");
    expect(field).toHaveAttribute("aria-valuemin", "1");
    expect(field).toHaveAttribute("aria-valuemax", "5");
  });

  it("atMin: decrease aria-disabled but focusable", () => {
    render(<QuantityStepper value={1} />);
    const dec = screen.getByRole("button", { name: "Decrease quantity" });
    expect(dec).toHaveAttribute("aria-disabled", "true");
    expect(dec).not.toBeDisabled();
  });

  it("atMax: increase aria-disabled at the stock ceiling", () => {
    render(<QuantityStepper value={3} max={3} />);
    expect(screen.getByRole("button", { name: "Increase quantity" })).toHaveAttribute("aria-disabled", "true");
  });

  it("disabled: whole control natively disabled", () => {
    render(<QuantityStepper value={1} disabled />);
    expect(screen.getByRole("spinbutton")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
  });

  it("loading: skeleton only", () => {
    render(<QuantityStepper value={1} loading />);
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("buttons step within bounds", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled max={3} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    expect(onChange).toHaveBeenLastCalledWith(3);
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    expect(onChange).toHaveBeenCalledTimes(1); // at max, guarded
  });

  it("typed values commit on Enter and clamp to bounds", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled max={5} onChange={onChange} />);
    const field = screen.getByRole("spinbutton");
    await user.clear(field);
    await user.type(field, "99{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it("non-numeric input reverts on blur without emitting", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    const field = screen.getByRole("spinbutton");
    await user.clear(field);
    await user.type(field, "abc");
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveValue("2");
  });

  it("ArrowUp/ArrowDown and Home/End follow APG", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled min={1} max={9} onChange={onChange} />);
    const field = screen.getByRole("spinbutton");
    field.focus();
    await user.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith(3);
    await user.keyboard("{ArrowDown}");
    expect(onChange).toHaveBeenLastCalledWith(2);
    await user.keyboard("{End}");
    expect(onChange).toHaveBeenLastCalledWith(9);
    await user.keyboard("{Home}");
    expect(onChange).toHaveBeenLastCalledWith(1);
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <QuantityStepper value={2} min={1} max={5} />
        <QuantityStepper value={1} disabled />
        <QuantityStepper value={1} loading />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
