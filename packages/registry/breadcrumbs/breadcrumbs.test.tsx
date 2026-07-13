import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { Breadcrumbs } from "./breadcrumbs";

const items = [
  { label: "Home", href: "/" },
  { label: "Apparel", href: "/apparel" },
  { label: "Heavyweight Organic Tee" },
];

describe("states + behavior (context.json)", () => {
  it("APG structure: labeled nav, ordered list, unlinked current with aria-current", () => {
    render(<Breadcrumbs items={items} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav.querySelector("ol")).toBeInTheDocument();
    expect(within(nav).getAllByRole("link")).toHaveLength(2);
    const current = screen.getByText("Heavyweight Organic Tee");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current.tagName).not.toBe("A");
  });

  it("separators are aria-hidden and outside link text", () => {
    render(<Breadcrumbs items={items} />);
    const home = screen.getByRole("link", { name: "Home" });
    expect(home).toHaveAccessibleName("Home"); // no slash in the name
    const separators = document.querySelectorAll('[aria-hidden="true"]');
    expect(separators.length).toBe(2);
  });

  it("current page stays unlinked even when given an href", () => {
    render(<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Here", href: "/here" }]} />);
    expect(screen.queryByRole("link", { name: "Here" })).not.toBeInTheDocument();
  });

  it("single item renders nothing; loading renders skeleton", () => {
    const { container, rerender } = render(<Breadcrumbs items={[{ label: "Home" }]} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<Breadcrumbs items={items} loading />);
    expect(screen.getByRole("navigation")).toHaveAttribute("aria-busy", "true");
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(<Breadcrumbs items={items} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
