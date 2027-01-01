import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import type { Order } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { OrderHistoryItem } from "./order-history-item";

const order: Order = {
  id: "order_1",
  orderNumber: "#1042",
  createdAt: "2026-07-10T14:32:00Z",
  status: "delivered",
  lines: [
    { id: "l1", productId: "p", variantId: "v", title: "Tee", quantity: 2, unitPrice: usd(3500), lineTotal: usd(7000) },
    { id: "l2", productId: "p2", variantId: "v2", title: "Mug", quantity: 1, unitPrice: usd(1800), lineTotal: usd(1800) },
  ],
  cost: { subtotal: usd(8800), total: usd(8800) },
};

const renderRow = (props: Partial<React.ComponentProps<typeof OrderHistoryItem>> = {}) =>
  render(
    <ul>
      <OrderHistoryItem order={order} href="/account/orders/order_1" {...props} />
    </ul>
  );

describe("states + behavior (context.json)", () => {
  it("default: heading, one named stretched link, date, count, total", () => {
    renderRow({ locale: "en-US" });
    expect(screen.getByRole("heading", { name: "View order #1042" })).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("View order #1042");
    const meta = screen.getByText(/Jul 10, 2026/).closest("p")!;
    expect(meta).toHaveTextContent("3 items");
    expect(screen.getByText("$88.00")).toBeInTheDocument();
  });

  it("delivered: success-token status chip with text", () => {
    renderRow();
    const chip = screen.getByText("Delivered");
    expect(chip.className).toContain("success");
  });

  it("cancelled: muted status, not destructive", () => {
    render(
      <ul>
        <OrderHistoryItem order={{ ...order, status: "cancelled" }} href="#" />
      </ul>
    );
    const chip = screen.getByText("Cancelled");
    expect(chip.className).toContain("muted");
    expect(chip.className).not.toContain("destructive");
  });

  it("loading: aria-hidden skeleton without link", () => {
    renderRow({ loading: true });
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(
      <ul aria-label="Orders" className="list-none divide-y divide-border p-0">
        <OrderHistoryItem order={order} href="#" />
        <OrderHistoryItem order={{ ...order, id: "o2", orderNumber: "#1041", status: "cancelled" }} href="#" />
        <OrderHistoryItem order={order} href="#" loading />
      </ul>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("bad data", () => {
  it("an unreadable date is left out, the rest stays", () => {
    const { container } = renderRow({ order: { ...order, createdAt: "not a date" } });
    expect(screen.getByRole("link")).toBeInTheDocument();
    expect(container.querySelector("time")).toBeNull();
  });
});
