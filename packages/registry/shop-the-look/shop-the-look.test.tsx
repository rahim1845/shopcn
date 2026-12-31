import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { cap, tee } from "@/lib/fixtures";
import { ShopTheLook } from "./shop-the-look";

const soldOutCap = { ...cap, variants: cap.variants.map((v) => ({ ...v, availableForSale: false })) };
const look = (
  <ShopTheLook
    image={{ src: "/look.webp", alt: "Tee and cap on a rail" }}
    items={[
      { product: tee, x: 30, y: 30 },
      { product: soldOutCap, x: 70, y: 80 },
    ]}
  />
);
const marker = (name: string) => screen.getByRole("button", { name: `Show ${name}` });

describe("states (context.json)", () => {
  it("default: markers closed, and every product is a plain link too", () => {
    render(look);
    expect(marker(tee.title)).toHaveAttribute("aria-expanded", "false");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /Six-Panel Cap.*Out of stock/ })).toHaveAttribute("href", "/products/six-panel-cap");
    expect(screen.queryByRole("link", { name: "View product" })).not.toBeInTheDocument();
  });

  it("open: one card at a time", async () => {
    render(look);
    await userEvent.click(marker(tee.title));
    expect(screen.getByRole("link", { name: "View product" })).toHaveAttribute("href", `/products/${tee.handle}`);
    await userEvent.click(marker(cap.title));
    expect(marker(tee.title)).toHaveAttribute("aria-expanded", "false");
    expect(screen.getAllByRole("link", { name: "View product" })).toHaveLength(1);
  });

  it("loading", () => {
    render(<ShopTheLook image={{ src: "", alt: "" }} items={[]} loading />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("Escape closes and gives focus back to the marker", async () => {
    render(look);
    await userEvent.click(marker(tee.title));
    await userEvent.tab();
    await userEvent.keyboard("{Escape}");
    expect(marker(tee.title)).toHaveAttribute("aria-expanded", "false");
    expect(marker(tee.title)).toHaveFocus();
  });

  it("a press outside the photo closes the card", async () => {
    render(look);
    await userEvent.click(marker(tee.title));
    fireEvent.pointerDown(document.body);
    expect(marker(tee.title)).toHaveAttribute("aria-expanded", "false");
  });
});

describe("a11y", () => {
  it("zero axe violations with a card open", async () => {
    const { container } = render(look);
    await userEvent.click(marker(tee.title));
    expect(await axe(container)).toHaveNoViolations();
  });
});
