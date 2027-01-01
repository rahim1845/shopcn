import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { axe } from "jest-axe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SaleCountdown } from "./sale-countdown";

const NOW = new Date("2026-06-01T12:00:00Z");
const inSeconds = (s: number) => new Date(NOW.getTime() + s * 1000).toISOString();

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe("states (context.json)", () => {
  it("default: days to seconds plus the written end time", () => {
    render(<SaleCountdown endsAt={inSeconds(2 * 86400 + 3 * 3600 + 4 * 60 + 5)} timeZone="UTC" />);
    expect(screen.getByRole("timer")).toHaveTextContent("02days03hrs04min05sec");
    expect(screen.getByText(/Ends Jun 3, 2026/)).toHaveAttribute("dateTime");
  });

  it("lastHour: words change, not only color", () => {
    render(<SaleCountdown endsAt={inSeconds(1800)} />);
    expect(screen.getByText("Last hour")).toBeInTheDocument();
    expect(screen.queryByText("days")).not.toBeInTheDocument();
  });

  it("ended: no clock left, and it does not restart", () => {
    render(<SaleCountdown endsAt={inSeconds(-10)} />);
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(60_000));
    expect(screen.getByRole("status")).toHaveTextContent("This sale has ended");
  });

  it("loading", () => {
    render(<SaleCountdown endsAt={inSeconds(10)} loading />);
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("ticks and calls onEnd exactly once", () => {
    const onEnd = vi.fn();
    render(<SaleCountdown endsAt={inSeconds(3)} onEnd={onEnd} />);
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.getByRole("timer")).toHaveTextContent("02sec");
    act(() => void vi.advanceTimersByTime(5000));
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("an offer that was already over does not call onEnd", () => {
    const onEnd = vi.fn();
    render(<SaleCountdown endsAt={inSeconds(-10)} onEnd={onEnd} />);
    act(() => void vi.advanceTimersByTime(5000));
    expect(onEnd).not.toHaveBeenCalled();
  });

  it("server HTML has no clock reading that could mismatch", () => {
    expect(renderToString(<SaleCountdown endsAt={inSeconds(500)} />)).toContain("––");
  });
});

describe("a11y", () => {
  it("does not announce ticks; zero axe violations", async () => {
    const { container } = render(<SaleCountdown endsAt={inSeconds(500)} />);
    expect(screen.getByRole("timer", { name: /^Ends/ })).toHaveAttribute("aria-live", "off");
    vi.useRealTimers();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("bad data", () => {
  it("shows no clock at all without a real end time", () => {
    const { container } = render(<SaleCountdown endsAt="" />);
    expect(container).toBeEmptyDOMElement();
  });
});
