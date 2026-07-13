import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { FilterPanel } from "./filter-panel";

const groups = [
  {
    id: "color",
    label: "Color",
    options: [
      { value: "moss", label: "Moss", count: 12 },
      { value: "sand", label: "Sand", count: 8 },
      { value: "clay", label: "Clay", count: 0 },
    ],
  },
  {
    id: "size",
    label: "Size",
    options: [
      { value: "s", label: "S", count: 10 },
      { value: "m", label: "M", count: 15 },
    ],
  },
];

describe("states (context.json)", () => {
  it("default: open disclosure groups with native checkboxes and counts", () => {
    render(<FilterPanel groups={groups} selected={{}} />);
    expect(screen.getByRole("button", { name: /^Color/ })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("checkbox", { name: /Moss.*12/ })).not.toBeChecked();
    expect(screen.queryByText("Clear all")).not.toBeInTheDocument();
  });

  it("filtered: chips with named remove + Clear all", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FilterPanel groups={groups} selected={{ color: ["moss"], size: ["m"] }} onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Remove filter: Color: Moss" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onChange).toHaveBeenCalledWith({});
  });

  it("collapsedGroup: user-closed groups stay closed and hide options", async () => {
    const user = userEvent.setup();
    render(<FilterPanel groups={groups} selected={{}} />);
    await user.click(screen.getByRole("button", { name: /^Size/ }));
    expect(screen.getByRole("button", { name: /^Size/ })).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("checkbox", { name: /^S.*10/ })).not.toBeInTheDocument();
  });

  it("zeroCount: options stay visible and toggleable", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FilterPanel groups={groups} selected={{}} onChange={onChange} />);
    const clay = screen.getByRole("checkbox", { name: /Clay.*0/ });
    expect(clay).toBeVisible();
    await user.click(clay);
    expect(onChange).toHaveBeenCalledWith({ color: ["clay"] });
  });

  it("loading: busy skeleton", () => {
    render(<FilterPanel groups={groups} selected={{}} loading />);
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("toggling emits the full next selection; chips remove one value", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FilterPanel groups={groups} selected={{ color: ["moss"] }} onChange={onChange} />);
    await user.click(screen.getByRole("checkbox", { name: /Sand.*8/ }));
    expect(onChange).toHaveBeenCalledWith({ color: ["moss", "sand"] });
    await user.click(screen.getByRole("button", { name: "Remove filter: Color: Moss" }));
    expect(onChange).toHaveBeenLastCalledWith({ color: [] });
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(
      <FilterPanel groups={groups} selected={{ color: ["moss"] }} />
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
