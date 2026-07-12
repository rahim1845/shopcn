import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { usd } from "@/lib/fixtures";
import { PromoCodeInput } from "./promo-code-input";

const applied = { code: "SUMMER10", label: "Summer sale", amount: usd(880) };

describe("states (context.json)", () => {
  it("default: collapsed disclosure with correct ARIA", () => {
    render(<PromoCodeInput onApply={() => {}} />);
    const toggle = screen.getByRole("button", { name: "Have a promo code?" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("expanded: toggle reveals and focuses the input", async () => {
    const user = userEvent.setup();
    render(<PromoCodeInput onApply={() => {}} />);
    await user.click(screen.getByRole("button", { name: "Have a promo code?" }));
    const input = screen.getByRole("textbox", { name: "Promo code" });
    expect(input).toBeVisible();
    await waitFor(() => expect(input).toHaveFocus());
  });

  it("collapsible=false renders the field directly", () => {
    render(<PromoCodeInput onApply={() => {}} collapsible={false} />);
    expect(screen.getByRole("textbox")).toBeVisible();
    expect(screen.queryByRole("button", { name: /promo code\?/i })).not.toBeInTheDocument();
  });

  it("applying: aria-disabled apply, focus preserved, announced", async () => {
    const user = userEvent.setup();
    let resolveApply!: () => void;
    const onApply = vi.fn(() => new Promise<void>((r) => (resolveApply = r)));
    render(<PromoCodeInput onApply={onApply} collapsible={false} />);
    await user.type(screen.getByRole("textbox"), "SAVE10");
    await user.click(screen.getByRole("button", { name: "Apply" }));
    const busyBtn = screen.getByRole("button", { name: "Applying…" });
    expect(busyBtn).toHaveAttribute("aria-disabled", "true");
    expect(busyBtn).not.toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Applying promo code");
    resolveApply();
    await waitFor(() => expect(screen.getByRole("button", { name: "Apply" })).toBeInTheDocument());
  });

  it("applied: chip + named remove; input hidden", () => {
    const onRemove = vi.fn();
    render(<PromoCodeInput applied={applied} onRemove={onRemove} />);
    expect(screen.getByText("SUMMER10")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove code SUMMER10" })).toBeInTheDocument();
  });

  it("error: rejection shows inline message, PRESERVES the typed code", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn(() => Promise.reject(new Error("Code expired")));
    render(<PromoCodeInput onApply={onApply} collapsible={false} />);
    const input = screen.getByRole("textbox");
    await user.type(input, "OLDCODE");
    await user.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Code expired"));
    expect(input).toHaveValue("OLDCODE");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Code expired");
  });

  it("loading: skeleton only", () => {
    render(<PromoCodeInput loading />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("trims the code and blocks empty submits", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(<PromoCodeInput onApply={onApply} collapsible={false} />);
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(onApply).not.toHaveBeenCalled();
    await user.type(screen.getByRole("textbox"), "  save10  ");
    await user.keyboard("{Enter}");
    expect(onApply).toHaveBeenCalledWith("save10");
  });

  it("remove returns to the input flow", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<PromoCodeInput applied={applied} onRemove={onRemove} />);
    await user.click(screen.getByRole("button", { name: /remove code/i }));
    expect(onRemove).toHaveBeenCalled();
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <PromoCodeInput onApply={() => {}} />
        <PromoCodeInput onApply={() => {}} collapsible={false} />
        <PromoCodeInput applied={applied} onRemove={() => {}} />
        <PromoCodeInput loading />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
