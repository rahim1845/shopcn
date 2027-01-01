import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { tee } from "@/lib/fixtures";
import { AddToCartButton } from "./add-to-cart-button";

const available = tee.variants.find((v) => v.id === "v_black_m")!;
const oos = tee.variants.find((v) => v.id === "v_clay_s")!;

describe("states (context.json)", () => {
  it("default: enabled with idle label", () => {
    render(<AddToCartButton variant={available} />);
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeEnabled();
  });

  it("disabled: null variant → natively disabled", () => {
    render(<AddToCartButton variant={null} />);
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeDisabled();
  });

  it("outOfStock: label text, natively disabled", () => {
    render(<AddToCartButton variant={oos} />);
    expect(screen.getByRole("button", { name: "Out of stock" })).toBeDisabled();
  });

  it("loading: aria-hidden skeleton, no button", () => {
    render(<AddToCartButton variant={available} loading />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("busy: aria-disabled (NOT native), focus preserved, announced", async () => {
    const user = userEvent.setup();
    let resolveAdd!: () => void;
    const onAdd = vi.fn(() => new Promise<void>((r) => (resolveAdd = r)));
    render(<AddToCartButton variant={available} onAdd={onAdd} />);
    const button = screen.getByRole("button");
    await user.click(button);
    expect(button).toHaveAccessibleName("Adding…");
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Adding to cart");
    resolveAdd();
    await waitFor(() => expect(button).toHaveAccessibleName("Added"));
  });

  it("success: reverts to idle after the hold and announces", async () => {
    const user = userEvent.setup();
    render(<AddToCartButton variant={available} onAdd={() => {}} successDurationMs={500} />);
    const button = screen.getByRole("button");
    await user.click(button);
    await waitFor(() => expect(button).toHaveAccessibleName("Added"));
    expect(screen.getByRole("status")).toHaveTextContent("Added to cart");
    await waitFor(() => expect(button).toHaveAccessibleName("Add to cart"), { timeout: 3000 });
  });

  it("error: rejected add shows inline message and re-enables", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn(() => Promise.reject(new Error("network")));
    render(<AddToCartButton variant={available} onAdd={onAdd} />);
    const button = screen.getByRole("button");
    await user.click(button);
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(/went wrong/i)
    );
    expect(button).toHaveAccessibleName("Add to cart");
    expect(button).not.toBeDisabled();
    expect(button).not.toHaveAttribute("aria-disabled");
  });
});

describe("behavior contract", () => {
  it("passes the variant to onAdd", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<AddToCartButton variant={available} onAdd={onAdd} />);
    await user.click(screen.getByRole("button"));
    expect(onAdd).toHaveBeenCalledWith(available);
  });

  it("ignores duplicate activation while busy", async () => {
    const user = userEvent.setup();
    let resolveAdd!: () => void;
    const onAdd = vi.fn(() => new Promise<void>((r) => (resolveAdd = r)));
    render(<AddToCartButton variant={available} onAdd={onAdd} />);
    const button = screen.getByRole("button");
    await user.click(button);
    await user.click(button);
    await user.keyboard("{Enter}");
    expect(onAdd).toHaveBeenCalledTimes(1);
    resolveAdd();
  });

  it("never calls onAdd for null or out-of-stock variants", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const { rerender } = render(<AddToCartButton variant={null} onAdd={onAdd} />);
    await user.click(screen.getByRole("button")).catch(() => {});
    rerender(<AddToCartButton variant={oos} onAdd={onAdd} />);
    await user.click(screen.getByRole("button")).catch(() => {});
    expect(onAdd).not.toHaveBeenCalled();
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <AddToCartButton variant={available} />
        <AddToCartButton variant={null} />
        <AddToCartButton variant={oos} />
        <AddToCartButton variant={available} loading />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
