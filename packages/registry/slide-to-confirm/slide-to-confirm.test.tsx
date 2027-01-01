import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SlideToConfirm } from "./slide-to-confirm";

const labels = { idle: "Slide to pay $35.00" };

// 352px track: 44px handle and 4px padding each side leave 300px to travel.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(352);
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(44);
});

function drag(handle: HTMLElement, to: number) {
  fireEvent.pointerDown(handle, { clientX: 0, button: 0, pointerId: 1 });
  fireEvent.pointerMove(handle, { clientX: to / 2, pointerId: 1 });
  fireEvent.pointerMove(handle, { clientX: to, pointerId: 1 });
  fireEvent.pointerUp(handle, { clientX: to, pointerId: 1 });
  fireEvent.click(handle);
}

describe("states (context.json)", () => {
  it("default: one button whose name explains both ways", () => {
    render(<SlideToConfirm labels={labels} />);
    expect(screen.getByRole("button", { name: "Slide to pay $35.00, or press twice" })).toBeEnabled();
  });

  it("armed: the first press asks for a second and does not confirm", async () => {
    const onConfirm = vi.fn();
    render(<SlideToConfirm labels={labels} onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("status")).toHaveTextContent("Press again to confirm");
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("busy: ignores more input and keeps focus", async () => {
    const onConfirm = vi.fn(() => new Promise<void>(() => {}));
    render(<SlideToConfirm onConfirm={onConfirm} />);
    const handle = screen.getByRole("button");
    await userEvent.dblClick(handle);
    expect(handle).toHaveAttribute("aria-disabled", "true");
    await userEvent.dblClick(handle);
    drag(handle, 300);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(handle).toHaveFocus();
  });

  it("success: announced", async () => {
    render(<SlideToConfirm onConfirm={() => Promise.resolve()} />);
    await userEvent.dblClick(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Confirmed"));
  });

  it("error: shows why and can be tried again", async () => {
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValueOnce(undefined);
    render(<SlideToConfirm onConfirm={onConfirm} />);
    await userEvent.dblClick(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Please try again"));
    await userEvent.dblClick(screen.getByRole("button"));
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });

  it("disabled and loading", () => {
    const { rerender } = render(<SlideToConfirm disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
    rerender(<SlideToConfirm loading />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("a full drag confirms once", () => {
    const onConfirm = vi.fn();
    render(<SlideToConfirm onConfirm={onConfirm} />);
    drag(screen.getByRole("button"), 290);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("a short drag springs back without arming", () => {
    const onConfirm = vi.fn();
    render(<SlideToConfirm onConfirm={onConfirm} />);
    drag(screen.getByRole("button"), 200);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("drags the other way on right-to-left pages", () => {
    const onConfirm = vi.fn();
    render(<div style={{ direction: "rtl" }}><SlideToConfirm onConfirm={onConfirm} /></div>);
    drag(screen.getByRole("button"), 290);
    expect(onConfirm).not.toHaveBeenCalled();
    drag(screen.getByRole("button"), -290);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("works from the keyboard; Escape disarms", async () => {
    const onConfirm = vi.fn();
    render(<SlideToConfirm onConfirm={onConfirm} />);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}{Escape}{Enter}");
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(<><SlideToConfirm /><SlideToConfirm disabled /><SlideToConfirm loading /></>);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("drag without a click after it", () => {
  it("lets go of the pointer, and the keyboard still works", async () => {
    const onConfirm = vi.fn();
    render(<SlideToConfirm onConfirm={onConfirm} />);
    const handle = screen.getByRole("button");
    fireEvent.pointerDown(handle, { clientX: 0, button: 0, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: 80, pointerId: 1 });
    fireEvent.pointerUp(handle, { clientX: 80, pointerId: 1 });
    const resting = handle.style.insetInlineStart;
    fireEvent.pointerMove(handle, { clientX: 300, pointerId: 1 });
    expect(handle.style.insetInlineStart).toBe(resting);
    handle.focus();
    await userEvent.keyboard("{Enter}{Enter}");
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
