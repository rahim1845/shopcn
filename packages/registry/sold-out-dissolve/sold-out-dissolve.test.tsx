import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { tote } from "@/lib/fixtures";
import { SoldOutDissolve } from "./sold-out-dissolve";

const gone = { ...tote, variants: tote.variants.map((v) => ({ ...v, availableForSale: false })) };

describe("states (context.json)", () => {
  it("default: photo, link and price", () => {
    render(<SoldOutDissolve product={tote} />);
    expect(screen.getByRole("link", { name: tote.title })).toHaveAttribute("href", "/products/waxed-canvas-tote");
    expect(screen.queryByText("Sold out")).toBeNull();
  });
  it("soldOut: read from the variants, still links, announces nothing on load", () => {
    render(<SoldOutDissolve product={gone} onNotify={() => {}} />);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: tote.title })).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
  it("notified: confirms and doesn't ask twice", async () => {
    const onNotify = vi.fn();
    const { rerender } = render(<SoldOutDissolve product={gone} onNotify={onNotify} />);
    await userEvent.click(screen.getByRole("button", { name: "Notify me" }));
    rerender(<SoldOutDissolve product={gone} onNotify={onNotify} notified />);
    await userEvent.click(screen.getByRole("button", { name: "We'll let you know" }));
    expect(onNotify).toHaveBeenCalledTimes(1);
    expect(onNotify).toHaveBeenCalledWith(gone);
  });
  it("loading: skeleton only", () => {
    render(<SoldOutDissolve product={tote} loading />);
    expect(screen.queryByRole("article")).toBeNull();
  });
});

it("announces selling out and coming back", () => {
  const { rerender } = render(<SoldOutDissolve product={tote} soldOut={false} />);
  rerender(<SoldOutDissolve product={tote} soldOut />);
  expect(screen.getByRole("status")).toHaveTextContent("Waxed Canvas Tote just sold out");
  rerender(<SoldOutDissolve product={tote} soldOut={false} />);
  expect(screen.getByRole("status")).toHaveTextContent("Waxed Canvas Tote is back in stock");
});

it("a11y: no violations", async () => {
  const { container } = render(<SoldOutDissolve product={gone} onNotify={() => {}} />);
  expect(await axe(container)).toHaveNoViolations();
});
