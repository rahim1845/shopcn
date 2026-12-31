import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { cap, socks, tee, tote } from "@/lib/fixtures";
import { BundleBuilder } from "./bundle-builder";
import type { BundleItem } from "./bundle-builder";

// $35.00 + $78.00 + $16.00 = $129.00
const items: BundleItem[] = [
  { product: tee, variant: tee.variants[0]!, required: true },
  { product: tote, variant: tote.variants[0]! },
  { product: socks, variant: socks.variants[0]! },
];
const soldOut: BundleItem = { product: cap, variant: { ...cap.variants[0]!, availableForSale: false } };
const discount = { minItems: 3, percent: 10 };
const total = () => screen.getAllByRole("status")[0]!;

describe("states (context.json)", () => {
  it("default: discounted total next to the full price", () => {
    render(<BundleBuilder items={items} discount={discount} />);
    expect(total()).toHaveTextContent("Total for 3 items");
    expect(total()).toHaveTextContent("$116.10");
    expect(total()).toHaveTextContent("$129.00");
    expect(screen.getByRole("checkbox", { name: /Heavyweight Organic Tee.*This item/ })).toBeDisabled();
  });

  it("partial: total drops and says what unlocks the saving", async () => {
    render(<BundleBuilder items={items} discount={discount} />);
    await userEvent.click(screen.getByRole("checkbox", { name: /Tote/ }));
    expect(total()).toHaveTextContent("$51.00");
    expect(total()).toHaveTextContent("Add 1 more item to save 10%");
  });

  it("soldOut: never ticked, never counted, no impossible promise", () => {
    render(<BundleBuilder items={[items[0]!, items[1]!, soldOut]} discount={discount} />);
    const box = screen.getByRole("checkbox", { name: /Cap.*Out of stock/ });
    expect(box).toBeDisabled();
    expect(box).not.toBeChecked();
    expect(total()).toHaveTextContent("$113.00");
    expect(total()).not.toHaveTextContent("to save");
  });

  it("busy: one call only", async () => {
    const onAdd = vi.fn(() => new Promise<void>(() => {}));
    render(<BundleBuilder items={items} onAdd={onAdd} />);
    await userEvent.dblClick(screen.getByRole("button"));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Adding…" })).toHaveAttribute("aria-disabled", "true");
  });

  it("success and error are announced", async () => {
    const onAdd = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
    render(<BundleBuilder items={items} onAdd={onAdd} />);
    await userEvent.click(screen.getByRole("button"));
    expect(await screen.findByText("Nothing was added. Please try again.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getAllByRole("status")[1]).toHaveTextContent("Added to cart"));
  });

  it("loading", () => {
    render(<BundleBuilder items={[]} loading />);
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("adds exactly the ticked variants in one call", async () => {
    const onAdd = vi.fn();
    render(<BundleBuilder items={items} onAdd={onAdd} />);
    await userEvent.click(screen.getByRole("checkbox", { name: /Socks/ }));
    await userEvent.click(screen.getByRole("button", { name: "Add 2 items to cart" }));
    expect(onAdd).toHaveBeenCalledExactlyOnceWith([items[0]!.variant, items[1]!.variant]);
  });

  it("nothing ticked: button is disabled", async () => {
    render(<BundleBuilder items={[{ ...items[1]!, defaultSelected: false }]} />);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(<><BundleBuilder items={[...items, soldOut]} discount={discount} /><BundleBuilder items={[]} loading labels={{ title: "Loading set" }} /></>);
    expect(await axe(container)).toHaveNoViolations();
  });
});
