import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bottle, cap, tee, tote } from "@/lib/fixtures";
import { SwipeStack } from "./swipe-stack";

const products = [tote, tee, cap, bottle];
beforeEach(() => void vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300));
afterEach(() => vi.restoreAllMocks());

function swipe(to: number) {
  const card = screen.getAllByRole("article")[0]!;
  fireEvent.pointerDown(card, { clientX: 0, button: 0, pointerId: 1 });
  fireEvent.pointerMove(card, { clientX: to / 2, pointerId: 1 });
  fireEvent.pointerMove(card, { clientX: to, pointerId: 1 });
  fireEvent.pointerUp(card, { clientX: to, pointerId: 1 });
}

describe("states (context.json)", () => {
  it("default: only the top card can be reached", () => {
    const { container } = render(<SwipeStack label="Picks" products={products} />);
    expect(screen.getByRole("region", { name: "Picks" })).toBeInTheDocument();
    expect(container.querySelectorAll("article[inert]")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Undo" })).toHaveAttribute("aria-disabled", "true");
  });
  it("empty: reached at the end, and can start again", async () => {
    render(<SwipeStack label="Picks" products={[tote]} intensity="none" />);
    await userEvent.click(screen.getByRole("button", { name: "Pass" }));
    expect(screen.getByText("That's all for now")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Start again" }));
    expect(screen.getByRole("link", { name: tote.title })).toBeInTheDocument();
  });
  it("empty from the start: no way to start again", () => {
    render(<SwipeStack label="Picks" products={[]} />);
    expect(screen.getByText("That's all for now")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Start again" })).toBeNull();
  });
  it("loading: skeleton only", () => {
    render(<SwipeStack label="Picks" products={products} loading />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("behavior", () => {
  it("a throw to the right saves once, to the left passes", async () => {
    const onChoose = vi.fn();
    render(<SwipeStack label="Picks" products={products} onChoose={onChoose} />);
    swipe(200);
    await waitFor(() => expect(onChoose).toHaveBeenCalledWith(tote, "save"), { timeout: 2000 });
    swipe(-200);
    await waitFor(() => expect(onChoose).toHaveBeenLastCalledWith(tee, "pass"), { timeout: 2000 });
    expect(onChoose).toHaveBeenCalledTimes(2);
  });
  it("a small drag that stops before letting go stays, and so does a twitch", async () => {
    const onChoose = vi.fn();
    render(<SwipeStack label="Picks" products={products} onChoose={onChoose} />);
    const card = screen.getAllByRole("article")[0]!;
    fireEvent.pointerDown(card, { clientX: 0, button: 0, pointerId: 1 });
    fireEvent.pointerMove(card, { clientX: 20, pointerId: 1 });
    fireEvent.pointerMove(card, { clientX: 60, pointerId: 1 });
    await new Promise((resolve) => setTimeout(resolve, 120));
    fireEvent.pointerUp(card, { clientX: 60, pointerId: 1 });
    await new Promise((resolve) => setTimeout(resolve, 900));
    swipe(16);
    await new Promise((resolve) => setTimeout(resolve, 900));
    expect(onChoose).not.toHaveBeenCalled();
  });
  it("buttons do the same, announce it, and undo takes it back", async () => {
    const onChoose = vi.fn();
    const onUndo = vi.fn();
    render(<SwipeStack label="Picks" products={products} onChoose={onChoose} onUndo={onUndo} intensity="none" />);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onChoose).toHaveBeenCalledWith(tote, "save");
    expect(screen.getByRole("status")).toHaveTextContent("Saved Waxed Canvas Tote. Now showing Heavyweight Organic Tee.");
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledWith(tote);
    expect(screen.getAllByRole("article")[0]).toHaveTextContent(tote.title);
  });
  it("pressing fast never decides twice for one card", async () => {
    const onChoose = vi.fn();
    render(<SwipeStack label="Picks" products={products} onChoose={onChoose} />);
    await userEvent.dblClick(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onChoose).toHaveBeenCalled(), { timeout: 2000 });
    expect(onChoose).toHaveBeenCalledTimes(1);
  });
});

it("a11y: no violations", async () => {
  const { container } = render(<SwipeStack label="Picks" products={products} />);
  expect(await axe(container)).toHaveNoViolations();
});
