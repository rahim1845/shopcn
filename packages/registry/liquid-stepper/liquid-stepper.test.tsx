import type * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { LiquidStepper } from "./liquid-stepper";

function setup(props: Partial<React.ComponentProps<typeof LiquidStepper>> = {}) {
  const onChange = vi.fn();
  render(<LiquidStepper value={2} onChange={onChange} max={5} {...props} />);
  return { onChange, field: screen.getByRole("spinbutton", { name: "Quantity" }) };
}

describe("states (context.json)", () => {
  it("default: field with its range", () => {
    const { field } = setup();
    expect(field).toHaveValue("2");
    expect(field).toHaveAttribute("aria-valuemin", "1");
    expect(field).toHaveAttribute("aria-valuemax", "5");
  });
  it("limit: refuses, keeps focus and says how many there are", async () => {
    const { onChange } = setup({ value: 5 });
    const plus = screen.getByRole("button", { name: "Increase quantity" });
    expect(plus).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(plus);
    expect(onChange).not.toHaveBeenCalled();
    expect(plus).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("Only 5 available");
  });
  it("disabled and loading: nothing to use", () => {
    const { rerender } = render(<LiquidStepper value={1} disabled />);
    expect(screen.getByRole("spinbutton")).toBeDisabled();
    rerender(<LiquidStepper value={1} loading />);
    expect(screen.queryByRole("spinbutton")).toBeNull();
  });
});

describe("behavior", () => {
  it("buttons step by one and stop at the minimum", async () => {
    const { onChange } = setup({ value: 1 });
    await userEvent.click(screen.getByRole("button", { name: "Increase quantity" }));
    await userEvent.click(screen.getByRole("button", { name: "Decrease quantity" }));
    expect(onChange.mock.calls).toEqual([[2]]);
  });
  it("keys: arrows, Home and End", async () => {
    const { onChange, field } = setup();
    await userEvent.type(field, "{ArrowUp}{ArrowDown}{Home}{End}");
    expect(onChange.mock.calls).toEqual([[3], [1], [1], [5]]);
  });
  it("typing is corrected to the range; nonsense is dropped", () => {
    const { onChange, field } = setup();
    fireEvent.change(field, { target: { value: "99" } });
    fireEvent.blur(field);
    expect(onChange).toHaveBeenCalledWith(5);
    fireEvent.change(field, { target: { value: "abc" } });
    fireEvent.blur(field);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(field).toHaveValue("2");
  });
});

it("a11y: no violations", async () => {
  const { container } = render(<LiquidStepper value={2} max={5} />);
  expect(await axe(container)).toHaveNoViolations();
});
