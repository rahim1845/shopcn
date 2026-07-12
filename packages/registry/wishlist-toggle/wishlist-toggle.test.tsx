import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { WishlistToggle } from "./wishlist-toggle";

describe("states (context.json)", () => {
  it("default: aria-pressed=false with a stable product-scoped name", () => {
    render(<WishlistToggle productTitle="Heavyweight Tee" saved={false} />);
    const button = screen.getByRole("button", { name: "Save Heavyweight Tee" });
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("saved: aria-pressed=true, SAME accessible name", () => {
    render(<WishlistToggle productTitle="Heavyweight Tee" saved />);
    const button = screen.getByRole("button", { name: "Save Heavyweight Tee" });
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("busy failure: failureMessage announced and visible", () => {
    render(
      <WishlistToggle productTitle="Tee" saved={false} failureMessage="Couldn't save. Try again." />
    );
    expect(screen.getByRole("status")).toHaveTextContent("Couldn't save. Try again.");
  });

  it("disabled + loading", () => {
    const { rerender } = render(<WishlistToggle productTitle="Tee" saved={false} disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
    rerender(<WishlistToggle productTitle="Tee" saved={false} loading />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("emits the NEXT saved state (controlled)", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const { rerender } = render(
      <WishlistToggle productTitle="Tee" saved={false} onToggle={onToggle} />
    );
    await user.click(screen.getByRole("button"));
    expect(onToggle).toHaveBeenCalledWith(true);
    rerender(<WishlistToggle productTitle="Tee" saved onToggle={onToggle} />);
    await user.click(screen.getByRole("button"));
    expect(onToggle).toHaveBeenLastCalledWith(false);
  });

  it("saved state announces politely", () => {
    render(<WishlistToggle productTitle="Tee" saved />);
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
  });

  it("optional visible label flips while the name stays stable", () => {
    const { rerender } = render(
      <WishlistToggle productTitle="Tee" saved={false} showLabel />
    );
    const button = screen.getByRole("button", { name: "Save Tee" });
    expect(button).toHaveTextContent("Save");
    rerender(<WishlistToggle productTitle="Tee" saved showLabel />);
    expect(button).toHaveTextContent("Saved");
    // name stays stable even though the visible label flipped
    expect(screen.getByRole("button", { name: "Save Tee" })).toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <WishlistToggle productTitle="A" saved={false} />
        <WishlistToggle productTitle="B" saved showLabel />
        <WishlistToggle productTitle="C" saved={false} disabled />
        <WishlistToggle productTitle="D" saved={false} loading />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
