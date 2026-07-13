import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { SortDropdown } from "./sort-dropdown";

const options = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "newest", label: "Newest" },
];

describe("states + behavior (context.json)", () => {
  it("default: native labeled select showing the current value", () => {
    render(<SortDropdown options={options} value="price-asc" />);
    const select = screen.getByRole("combobox", { name: "Sort by" });
    expect(select.tagName).toBe("SELECT"); // native, deliberately
    expect(select).toHaveValue("price-asc");
  });

  it("emits on change (controlled)", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SortDropdown options={options} value="featured" onChange={onChange} />);
    await user.selectOptions(screen.getByRole("combobox"), "newest");
    expect(onChange).toHaveBeenCalledWith("newest");
  });

  it("labelHidden keeps the label for screen readers", () => {
    render(<SortDropdown options={options} value="featured" labelHidden />);
    expect(screen.getByRole("combobox", { name: "Sort by" })).toBeInTheDocument();
    expect(screen.getByText("Sort by")).toHaveClass("sr-only");
  });

  it("disabled + loading", () => {
    const { rerender } = render(<SortDropdown options={options} value="featured" disabled />);
    expect(screen.getByRole("combobox")).toBeDisabled();
    rerender(<SortDropdown options={options} value="featured" loading />);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(<SortDropdown options={options} value="featured" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
