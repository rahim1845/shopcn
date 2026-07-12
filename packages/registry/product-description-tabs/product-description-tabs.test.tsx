import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { ProductDescriptionTabs } from "./product-description-tabs";

const sections = [
  { id: "description", label: "Description", content: <p>Boxy fit tee.</p> },
  { id: "details", label: "Details", content: <p>240gsm organic cotton.</p> },
  { id: "shipping", label: "Shipping & Returns", content: <p>Free over $75.</p> },
];

describe("states (context.json)", () => {
  it("default: tablist with first section active", () => {
    render(<ProductDescriptionTabs sections={sections} />);
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("tab", { name: "Description" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Boxy fit tee.");
  });

  it("defaultSectionId opens a specific section", () => {
    render(<ProductDescriptionTabs sections={sections} defaultSectionId="shipping" />);
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Free over $75.");
  });

  it("selected: clicking a tab swaps panel and emits", async () => {
    const user = userEvent.setup();
    const onSectionChange = vi.fn();
    render(<ProductDescriptionTabs sections={sections} onSectionChange={onSectionChange} />);
    await user.click(screen.getByRole("tab", { name: "Details" }));
    expect(onSectionChange).toHaveBeenCalledWith("details");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("240gsm organic cotton.");
  });

  it("single: no tab chrome, heading + content instead", () => {
    render(<ProductDescriptionTabs sections={[sections[0]!]} />);
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Description" })).toBeInTheDocument();
    expect(screen.getByText("Boxy fit tee.")).toBeInTheDocument();
  });

  it("loading: busy skeleton; empty sections render nothing", () => {
    const { container, rerender } = render(<ProductDescriptionTabs sections={sections} loading />);
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    rerender(<ProductDescriptionTabs sections={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("keyboard (APG tabs via Radix)", () => {
  it("arrows move focus with automatic activation", async () => {
    const user = userEvent.setup();
    render(<ProductDescriptionTabs sections={sections} />);
    await user.tab();
    expect(screen.getByRole("tab", { name: "Description" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Details" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Details" })).toHaveAttribute("aria-selected", "true");
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <ProductDescriptionTabs sections={sections} />
        <ProductDescriptionTabs sections={[sections[0]!]} />
        <ProductDescriptionTabs sections={sections} loading />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
