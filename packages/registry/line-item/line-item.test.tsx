import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import type { LineItem as LineItemValue } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { LineItem } from "./line-item";

const line: LineItemValue = {
  id: "line_1",
  productId: "prod_tee",
  variantId: "v_black_m",
  title: "Heavyweight Organic Tee",
  variantTitle: "Black / M",
  quantity: 2,
  unitPrice: usd(3500),
  compareAtUnitPrice: usd(4500),
  lineTotal: usd(7000),
};

const single: LineItemValue = { ...line, id: "line_2", quantity: 1, compareAtUnitPrice: undefined };

const renderRow = (props: Partial<React.ComponentProps<typeof LineItem>> = {}) =>
  render(
    <ul aria-label="Cart items">
      <LineItem line={line} onQuantityChange={() => {}} onRemove={() => {}} {...props} />
    </ul>
  );

describe("states (context.json)", () => {
  it("default: named controls, variant text, sale unit price", () => {
    renderRow();
    expect(screen.getByRole("button", { name: "Increase quantity of Heavyweight Organic Tee" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Heavyweight Organic Tee" })).toBeInTheDocument();
    expect(screen.getByText("Black / M")).toBeInTheDocument();
    expect(screen.getByText(/original price/i)).toBeInTheDocument();
  });

  it("readOnly: no callbacks → plain quantity text, no controls", () => {
    render(
      <ul>
        <LineItem line={line} />
      </ul>
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("Qty 2")).toBeInTheDocument();
  });

  it("updating: controls aria-disabled, still focusable", () => {
    renderRow({ updating: true });
    const inc = screen.getByRole("button", { name: /increase quantity/i });
    expect(inc).toHaveAttribute("aria-disabled", "true");
    expect(inc).not.toBeDisabled();
  });

  it("loading: aria-hidden skeleton, no content", () => {
    renderRow({ loading: true });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByText(line.title)).not.toBeInTheDocument();
  });

  it("showLineTotal adds the emphasized total", () => {
    renderRow({ showLineTotal: true, locale: "en-US" });
    expect(screen.getByText("$70.00")).toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("emits quantity changes and floors at 1", async () => {
    const user = userEvent.setup();
    const onQuantityChange = vi.fn();
    render(
      <ul>
        <LineItem line={single} onQuantityChange={onQuantityChange} onRemove={() => {}} />
      </ul>
    );
    await user.click(screen.getByRole("button", { name: /increase/i }));
    expect(onQuantityChange).toHaveBeenCalledWith("line_2", 2);
    await user.click(screen.getByRole("button", { name: /decrease/i }));
    expect(onQuantityChange).toHaveBeenCalledTimes(1); // floor at 1
  });

  it("emits remove with the line id; updating guards all controls", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onQuantityChange = vi.fn();
    const { rerender } = render(
      <ul>
        <LineItem line={line} onQuantityChange={onQuantityChange} onRemove={onRemove} />
      </ul>
    );
    await user.click(screen.getByRole("button", { name: /remove/i }));
    expect(onRemove).toHaveBeenCalledWith("line_1");
    rerender(
      <ul>
        <LineItem line={line} onQuantityChange={onQuantityChange} onRemove={onRemove} updating />
      </ul>
    );
    await user.click(screen.getByRole("button", { name: /increase/i }));
    expect(onQuantityChange).not.toHaveBeenCalled();
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <ul aria-label="Cart items">
        <LineItem line={line} onQuantityChange={() => {}} onRemove={() => {}} />
        <LineItem line={single} />
        <LineItem line={line} onQuantityChange={() => {}} onRemove={() => {}} updating />
        <LineItem line={line} loading />
      </ul>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
