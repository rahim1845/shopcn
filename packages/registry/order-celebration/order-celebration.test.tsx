import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { OrderCelebration } from "./order-celebration";

describe("states (context.json)", () => {
  it("default: title, number, message and actions are there at once", () => {
    render(<OrderCelebration orderNumber="#10482" message="A receipt is on its way."><a href="/o">View order</a></OrderCelebration>);
    expect(screen.getByRole("region", { name: "Order placed" })).toBeInTheDocument();
    expect(screen.getByText("Order #10482")).toBeInTheDocument();
    expect(screen.getByText("A receipt is on its way.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View order" })).toBeInTheDocument();
  });
  it("seenBefore: same content, no animation", () => {
    const animate = vi.fn();
    Element.prototype.animate = animate as never;
    const { unmount } = render(<OrderCelebration orderNumber="#1" celebrate={false} />);
    expect(screen.getByRole("heading", { name: "Order placed" })).toBeInTheDocument();
    expect(animate).not.toHaveBeenCalled();
    unmount();
    render(<OrderCelebration orderNumber="#1" />);
    expect(animate).toHaveBeenCalled();
    delete (Element.prototype as Partial<Element>).animate;
  });
  it("loading: skeleton only", () => {
    render(<OrderCelebration orderNumber="#1" loading />);
    expect(screen.queryByRole("heading")).toBeNull();
  });
});

it("moves focus to the title only when asked", () => {
  const { unmount } = render(<OrderCelebration orderNumber="#1" />);
  expect(document.body).toHaveFocus();
  unmount();
  render(<OrderCelebration orderNumber="#1" focusOnMount />);
  expect(screen.getByRole("heading")).toHaveFocus();
});

it("a11y: no violations", async () => {
  const { container } = render(<OrderCelebration orderNumber="#1" message="Done" />);
  expect(await axe(container)).toHaveNoViolations();
});
