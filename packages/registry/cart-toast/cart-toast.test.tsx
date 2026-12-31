import { act, fireEvent, render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usd } from "@/lib/fixtures";
import { CartToast } from "./cart-toast";

const item = { id: "1", title: "Organic Tee", detail: "Black / M", price: usd(3500) };
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("states (context.json)", () => {
  it("default: announces the item and offers cart and undo", () => {
    render(<CartToast item={item} onDismiss={() => {}} onUndo={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("Added to cart: Organic Tee, Black / M");
    expect(screen.getByRole("link", { name: "View cart" })).toHaveAttribute("href", "/cart");
    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
  });

  it("noUndo: no button that would do nothing", () => {
    render(<CartToast item={item} onDismiss={() => {}} />);
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
  });

  it("loading: says it is adding, and does not leave", () => {
    const onDismiss = vi.fn();
    render(<CartToast item={item} onDismiss={onDismiss} loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Adding to cart");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    wait(60_000);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("hidden: the status region is already there, empty", () => {
    render(<CartToast item={null} onDismiss={() => {}} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});

describe("behavior contract", () => {
  it("leaves after its time, without taking focus", () => {
    const onDismiss = vi.fn();
    render(<CartToast item={item} onDismiss={onDismiss} />);
    expect(document.body).toHaveFocus();
    wait(7900);
    expect(onDismiss).not.toHaveBeenCalled();
    wait(200);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("waits while hovered and leaves time afterwards", () => {
    const onDismiss = vi.fn();
    render(<CartToast item={item} onDismiss={onDismiss} />);
    const card = screen.getByRole("link").closest(".pointer-events-auto")!;
    wait(7500);
    fireEvent.mouseEnter(card);
    wait(60_000);
    expect(onDismiss).not.toHaveBeenCalled();
    fireEvent.mouseLeave(card);
    wait(1900);
    expect(onDismiss).not.toHaveBeenCalled();
    wait(200);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("waits while something inside has focus", () => {
    const onDismiss = vi.fn();
    render(<CartToast item={item} onDismiss={onDismiss} />);
    act(() => screen.getByRole("link").focus());
    wait(60_000);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("a new add starts the clock again", () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<CartToast item={item} onDismiss={onDismiss} />);
    wait(7000);
    rerender(<CartToast item={{ ...item, id: "2" }} onDismiss={onDismiss} />);
    wait(7000);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("closing under the pointer does not freeze the next toast", () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<CartToast item={item} onDismiss={onDismiss} />);
    fireEvent.mouseEnter(screen.getByRole("link").closest(".pointer-events-auto")!);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    rerender(<CartToast item={null} onDismiss={onDismiss} />);
    rerender(<CartToast item={{ ...item, id: "2" }} onDismiss={onDismiss} />);
    wait(8100);
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it("undo runs once and closes", () => {
    const onDismiss = vi.fn();
    const onUndo = vi.fn();
    render(<CartToast item={item} onDismiss={onDismiss} onUndo={onUndo} />);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    vi.useRealTimers();
    const { container } = render(<CartToast item={item} onDismiss={() => {}} onUndo={() => {}} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
