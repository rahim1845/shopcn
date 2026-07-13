import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import type { Address } from "@/lib/commerce-types";
import { formatAddress, OrderReviewBlock } from "./order-review-block";

const address: Address = {
  name: "Rahim Rangrez",
  line1: "12 Marina Walk",
  city: "Dubai",
  countryCode: "AE",
};

const rows = [
  { id: "contact", label: "Contact", value: "rahim@example.com", editHref: "/checkout/info" },
  { id: "address", label: "Shipping address", value: formatAddress(address), editHref: "/checkout/info" },
  { id: "payment", label: "Payment", value: "Visa ending 4242" },
];

describe("states (context.json)", () => {
  it("default: labeled section, dl rows, per-row named edit links", () => {
    render(<OrderReviewBlock rows={rows} />);
    expect(screen.getByRole("heading", { name: "Review your order" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit contact" })).toHaveAttribute("href", "/checkout/info");
    expect(screen.getByRole("link", { name: "Edit shipping address" })).toBeInTheDocument();
    // payment row has no edit target → no third edit control
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });

  it("readOnly: rows without edit targets are non-interactive", () => {
    render(<OrderReviewBlock rows={rows.map(({ id, label, value }) => ({ id, label, value }))} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("loading skeleton; empty rows render nothing", () => {
    const { container, rerender } = render(<OrderReviewBlock rows={rows} loading />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    rerender(<OrderReviewBlock rows={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("behavior contract", () => {
  it("onEdit renders a named button and emits the row id", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    render(<OrderReviewBlock rows={[{ id: "ship", label: "Shipping", value: "Express", onEdit }]} />);
    await user.click(screen.getByRole("button", { name: "Edit shipping" }));
    expect(onEdit).toHaveBeenCalledWith("ship");
  });

  it("formatAddress stacks lines and skips absent fields", () => {
    render(<>{formatAddress(address)}</>);
    const el = screen.getByText("12 Marina Walk").closest("address")!;
    expect(el).toHaveTextContent("Rahim Rangrez");
    expect(el).toHaveTextContent("Dubai");
    expect(el.querySelectorAll("span.block")).toHaveLength(4); // name, line1, city, country
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(<OrderReviewBlock rows={rows} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
