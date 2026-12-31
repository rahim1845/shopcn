import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { SizeGuide } from "./size-guide";
import type { SizeGuideProps } from "./size-guide";

const props: SizeGuideProps = {
  measurements: ["Chest", "Length"],
  rows: [
    { size: "S", values: [[88, 94], 69] },
    { size: "M", values: [[95, 101], 72] },
  ],
};
const openGuide = () => userEvent.click(screen.getByRole("button", { name: "Size guide" }));

describe("states (context.json)", () => {
  it("default: closed, only the trigger", () => {
    render(<SizeGuide {...props} />);
    expect(screen.getByRole("button", { name: "Size guide" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("open: table with headers, chosen size marked in words", async () => {
    render(<SizeGuide {...props} selectedSize="M" howToMeasure={["Keep the tape level."]} />);
    await openGuide();
    const dialog = screen.getByRole("dialog", { name: "Size guide" });
    expect(within(dialog).getByRole("columnheader", { name: "Chest" })).toBeInTheDocument();
    expect(within(dialog).getByRole("rowheader", { name: "M Selected" })).toBeInTheDocument();
    expect(within(dialog).getByText("Keep the tape level.")).toBeInTheDocument();
  });

  it("loading and empty", () => {
    const { rerender } = render(<SizeGuide {...props} open loading />);
    expect(screen.getByRole("status", { name: "Loading sizes" })).toBeInTheDocument();
    rerender(<SizeGuide {...props} open rows={[]} />);
    expect(screen.getByText(/don't have measurements/)).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("converts to inches, rounded to halves", async () => {
    render(<SizeGuide {...props} />);
    await openGuide();
    expect(screen.getByRole("cell", { name: "88–94" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "in" }));
    expect(screen.getByRole("cell", { name: "34.5–37" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "in" })).toHaveAttribute("aria-pressed", "true");
  });

  it("choosing a size reports it, closes, and returns focus", async () => {
    const onSelectSize = vi.fn();
    render(<SizeGuide {...props} onSelectSize={onSelectSize} />);
    await openGuide();
    await userEvent.click(screen.getByRole("button", { name: "Choose size M" }));
    expect(onSelectSize).toHaveBeenCalledWith("M");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Size guide" })).toHaveFocus();
  });

  it("Escape closes; controlled mode reports instead of closing itself", async () => {
    const onOpenChange = vi.fn();
    render(<SizeGuide {...props} open onOpenChange={onOpenChange} />);
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations, open", async () => {
    render(<SizeGuide {...props} open selectedSize="M" onSelectSize={() => {}} howToMeasure={["Tip"]} />);
    expect(await axe(screen.getByRole("dialog"))).toHaveNoViolations();
  });
});
