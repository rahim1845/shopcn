import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { WishlistBurst } from "./wishlist-burst";

describe("states (context.json)", () => {
  it("default and saved: the name stays, pressed changes", () => {
    const { rerender } = render(<WishlistBurst productTitle="Tote" saved={false} />);
    const button = screen.getByRole("button", { name: "Save Tote" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    rerender(<WishlistBurst productTitle="Tote" saved />);
    expect(button).toHaveAttribute("aria-pressed", "true");
  });
  it("withCount: shows the number", () => {
    render(<WishlistBurst productTitle="Tote" saved={false} count={1284} />);
    expect(screen.getByText("1,284")).toBeInTheDocument();
  });
  it("error: the reason is visible", () => {
    render(<WishlistBurst productTitle="Tote" saved={false} failureMessage="Couldn't save it" />);
    expect(screen.getByRole("status")).toHaveTextContent("Couldn't save it");
    expect(screen.getByRole("status")).not.toHaveClass("sr-only");
  });
  it("loading: skeleton only", () => {
    render(<WishlistBurst productTitle="Tote" saved={false} loading />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

it("reports and announces saving and removing", async () => {
  const onToggle = vi.fn();
  const { rerender } = render(<WishlistBurst productTitle="Tote" saved={false} onToggle={onToggle} />);
  await userEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("status")).toHaveTextContent("Saved");
  rerender(<WishlistBurst productTitle="Tote" saved onToggle={onToggle} />);
  await userEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("status")).toHaveTextContent("Removed from saved");
  expect(onToggle.mock.calls).toEqual([[true], [false]]);
});

it("a11y: no violations", async () => {
  const { container } = render(<WishlistBurst productTitle="Tote" saved count={3} />);
  expect(await axe(container)).toHaveNoViolations();
});
