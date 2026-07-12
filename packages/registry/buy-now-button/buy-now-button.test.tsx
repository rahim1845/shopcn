import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { tee } from "@/lib/fixtures";
import { BuyNowButton } from "./buy-now-button";

const available = tee.variants.find((v) => v.id === "v_black_m")!;
const oos = tee.variants.find((v) => v.id === "v_clay_s")!;

describe("states (context.json)", () => {
  it("default enabled; null and OOS natively disabled with text", () => {
    const { rerender } = render(<BuyNowButton variant={available} />);
    expect(screen.getByRole("button", { name: "Buy now" })).toBeEnabled();
    rerender(<BuyNowButton variant={null} />);
    expect(screen.getByRole("button", { name: "Buy now" })).toBeDisabled();
    rerender(<BuyNowButton variant={oos} />);
    expect(screen.getByRole("button", { name: "Out of stock" })).toBeDisabled();
  });

  it("busy: aria-disabled + announcement; idle after resolve (no held success)", async () => {
    const user = userEvent.setup();
    let resolve!: () => void;
    const onBuyNow = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(<BuyNowButton variant={available} onBuyNow={onBuyNow} />);
    const button = screen.getByRole("button");
    await user.click(button);
    expect(button).toHaveAccessibleName("Preparing checkout…");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Preparing checkout");
    resolve();
    await waitFor(() => expect(button).toHaveAccessibleName("Buy now"));
  });

  it("error: rejection shows inline message and recovers", async () => {
    const user = userEvent.setup();
    render(<BuyNowButton variant={available} onBuyNow={() => Promise.reject(new Error("x"))} />);
    await user.click(screen.getByRole("button"));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(/couldn't start/i)
    );
    expect(screen.getByRole("button", { name: "Buy now" })).toBeEnabled();
  });

  it("loading: skeleton only", () => {
    render(<BuyNowButton variant={available} loading />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("hard double-submit guard while busy", async () => {
    const user = userEvent.setup();
    let resolve!: () => void;
    const onBuyNow = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(<BuyNowButton variant={available} onBuyNow={onBuyNow} />);
    const button = screen.getByRole("button");
    await user.click(button);
    await user.click(button);
    await user.keyboard("{Enter} ");
    expect(onBuyNow).toHaveBeenCalledTimes(1);
    resolve();
  });

  it("secondary styling by default (not the primary token)", () => {
    render(<BuyNowButton variant={available} />);
    expect(screen.getByRole("button").className).not.toContain("bg-primary");
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <BuyNowButton variant={available} />
        <BuyNowButton variant={null} />
        <BuyNowButton variant={oos} />
        <BuyNowButton variant={available} loading />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
