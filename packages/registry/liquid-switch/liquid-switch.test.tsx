import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { LiquidSwitch } from "./liquid-switch";

const options = [{ value: "a", label: "Delivery" }, { value: "b", label: "Pickup" }, { value: "c", label: "Locker", disabled: true }];

describe("states (context.json)", () => {
  it("default: a named group of radios with one checked", () => {
    render(<LiquidSwitch label="How do you want it?" options={options} value="a" />);
    expect(screen.getByRole("group", { name: "How do you want it?" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Delivery" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Pickup" })).not.toBeChecked();
  });
  it("disabledOption: can't be chosen", async () => {
    const onChange = vi.fn();
    render(<LiquidSwitch label="How" options={options} value="a" onChange={onChange} />);
    expect(screen.getByRole("radio", { name: "Locker" })).toBeDisabled();
    await userEvent.click(screen.getByText("Locker"));
    expect(onChange).not.toHaveBeenCalled();
  });
  it("loading: skeleton only", () => {
    render(<LiquidSwitch label="How" options={options} value="a" loading />);
    expect(screen.queryByRole("radio")).toBeNull();
  });
});

describe("behavior", () => {
  it("reports the choice", async () => {
    const onChange = vi.fn();
    render(<LiquidSwitch label="How" options={options} value="a" onChange={onChange} />);
    await userEvent.click(screen.getByText("Pickup"));
    expect(onChange).toHaveBeenCalledWith("b");
  });
  it("two switches on a page don't share a group", () => {
    render(<><LiquidSwitch label="One" options={options} value="a" /><LiquidSwitch label="Two" options={options} value="b" /></>);
    const names = screen.getAllByRole("radio").map((r) => (r as HTMLInputElement).name);
    expect(new Set(names).size).toBe(2);
  });
});

it("a11y: no violations", async () => {
  const { container } = render(<LiquidSwitch label="How" options={options} value="a" />);
  expect(await axe(container)).toHaveNoViolations();
});
