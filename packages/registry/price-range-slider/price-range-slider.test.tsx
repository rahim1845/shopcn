import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { PriceRangeSlider } from "./price-range-slider";
import type { PriceBounds, PriceRangeSliderProps } from "./price-range-slider";

function Harness({ onChange, start = [1000, 20000], ...props }: Partial<PriceRangeSliderProps> & { start?: PriceBounds }) {
  const [value, setValue] = React.useState<PriceBounds>(start);
  return (
    <PriceRangeSlider
      min={1000}
      max={20000}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      {...props}
    />
  );
}
const low = () => screen.getByRole("slider", { name: "Lowest price" });
const high = () => screen.getByRole("slider", { name: "Highest price" });

describe("states (context.json)", () => {
  it("default: two named handles that speak prices, no reset", () => {
    render(<Harness histogram={[1, 4, 2]} resultCount={7} />);
    expect(low()).toHaveAttribute("aria-valuetext", "$10.00");
    expect(high()).toHaveAttribute("aria-valuetext", "$200.00");
    expect(screen.getByRole("status")).toHaveTextContent("7 products");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("narrowed: reset returns to the full range", async () => {
    const onChange = vi.fn();
    render(<Harness start={[3000, 9000]} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Any price" }));
    expect(onChange).toHaveBeenCalledWith([1000, 20000]);
  });

  it("noHistogram: no empty chart", () => {
    const { container } = render(<Harness />);
    expect(container.querySelector(".items-end[aria-hidden]")).not.toBeInTheDocument();
  });

  it("loading", () => {
    render(<Harness loading />);
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("reports on release, not while dragging", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.change(low(), { target: { value: "4000" } });
    fireEvent.change(low(), { target: { value: "5000" } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.pointerUp(low());
    expect(onChange).toHaveBeenCalledExactlyOnceWith([5000, 20000]);
  });

  it("handles stop at each other", () => {
    const onChange = vi.fn();
    render(<Harness start={[3000, 6000]} onChange={onChange} />);
    fireEvent.change(low(), { target: { value: "9000" } });
    fireEvent.pointerUp(low());
    expect(onChange).toHaveBeenCalledWith([6000, 6000]);
  });

  it("typed amounts commit on Enter and are clamped", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const to = screen.getByLabelText("To");
    await userEvent.clear(to);
    await userEvent.type(to, "75.50{Enter}");
    expect(onChange).toHaveBeenLastCalledWith([1000, 7550]);
    await userEvent.clear(to);
    await userEvent.type(to, "$9,999{Enter}");
    expect(onChange).toHaveBeenLastCalledWith([1000, 20000]);
  });

  it("nonsense and Escape leave the value alone", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const from = screen.getByLabelText("From");
    await userEvent.clear(from);
    await userEvent.type(from, "abc{Enter}");
    await userEvent.type(from, "55{Escape}");
    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(from).toHaveValue("$10.00");
  });

  it("reads amounts the way the locale writes them", async () => {
    const onChange = vi.fn();
    render(<Harness locale="de-DE" currencyCode="EUR" max={200000} start={[1000, 200000]} onChange={onChange} />);
    const to = screen.getByLabelText("To");
    await userEvent.clear(to);
    await userEvent.type(to, "1.234,50{Enter}");
    expect(onChange).toHaveBeenCalledWith([1000, 123450]);
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(<><Harness histogram={[1, 2]} resultCount={3} start={[3000, 9000]} /><PriceRangeSlider min={0} max={1} value={[0, 1]} loading /></>);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("bad data", () => {
  it("an unknown currency code does not crash the panel", () => {
    render(<Harness currencyCode="" />);
    expect(low()).toBeInTheDocument();
  });

  it("reads grouped yen as thousands, not as a fraction", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} currencyCode="JPY" locale="de-DE" />);
    const to = screen.getAllByRole("textbox")[1]!;
    await userEvent.clear(to);
    await userEvent.type(to, "2.500{Enter}");
    expect(onChange).toHaveBeenLastCalledWith([1000, 2500]);
  });
});
