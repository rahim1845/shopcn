import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { TrustBadges } from "./trust-badges";

const items = [
  { id: "returns", label: "30-day returns", description: "No questions asked" },
  { id: "shipping", label: "Free shipping over $75" },
  { id: "secure", label: "Secure checkout", icon: <svg aria-hidden="true" /> },
];

describe("states + behavior (context.json)", () => {
  it("default: labeled list of text items", () => {
    render(<TrustBadges items={items} />);
    const list = screen.getByRole("list", { name: "Store guarantees" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("30-day returns")).toBeInTheDocument();
    expect(screen.getByText("No questions asked")).toBeInTheDocument();
  });

  it("is entirely non-interactive", () => {
    render(<TrustBadges items={items} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("stacked orientation switches layout class", () => {
    render(<TrustBadges items={items} orientation="stacked" />);
    expect(screen.getByRole("list").className).toContain("flex-col");
  });

  it("empty renders nothing; loading renders skeleton", () => {
    const { container, rerender } = render(<TrustBadges items={[]} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<TrustBadges items={items} loading />);
    expect(screen.getByRole("list")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("30-day returns")).not.toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(<TrustBadges items={items} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
