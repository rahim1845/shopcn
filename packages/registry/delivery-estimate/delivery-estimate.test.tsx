import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usd } from "@/lib/fixtures";
import { DeliveryEstimate } from "./delivery-estimate";

afterEach(() => vi.useRealTimers());

describe("states (context.json)", () => {
  it("default: a day range, cost and destination", () => {
    render(<DeliveryEstimate from="2026-06-04" to="2026-06-06" cost={usd(0)} destination="10001" onDestinationChange={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("Get it Thu, Jun 4 – Sat, Jun 6, free delivery");
    expect(screen.getByText("Thu, Jun 4")).toHaveAttribute("dateTime", "2026-06-04");
    expect(screen.getByText(/Delivering to 10001/)).toBeInTheDocument();
  });

  it("cutoff: time left in words", () => {
    vi.useFakeTimers();
    vi.setSystemTime("2026-06-01T12:00:00Z");
    render(<DeliveryEstimate from="2026-06-04" cutoff="2026-06-01T14:14:00Z" />);
    expect(screen.getByText("Order within 2 hr 14 min")).toBeInTheDocument();
  });

  it("editing: focus goes in, the new code goes out, focus comes back", async () => {
    const onDestinationChange = vi.fn();
    render(<DeliveryEstimate from="2026-06-04" destination="10001" onDestinationChange={onDestinationChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Change" }));
    const input = screen.getByLabelText("Postal or ZIP code");
    expect(input).toHaveFocus();
    await userEvent.clear(input);
    await userEvent.type(input, " 94107 {Enter}");
    expect(onDestinationChange).toHaveBeenCalledWith("94107");
    expect(await screen.findByRole("button", { name: "Change" })).toHaveFocus();
  });

  it("error: keeps what was typed and explains", async () => {
    render(<DeliveryEstimate from="2026-06-04" destination="10001" onDestinationChange={() => Promise.reject(new Error("x"))} />);
    await userEvent.click(screen.getByRole("button", { name: "Change" }));
    await userEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("couldn't check");
    expect(screen.getByLabelText("Postal or ZIP code")).toHaveValue("10001");
    expect(screen.getByLabelText("Postal or ZIP code")).toBeInvalid();
  });

  it("unavailable and loading", () => {
    const { rerender } = render(<DeliveryEstimate destination="99999" />);
    expect(screen.getByRole("status")).toHaveTextContent("We don't deliver this to your address.");
    rerender(<DeliveryEstimate loading />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("withdraws the date when the cutoff passes, and says so once", () => {
    vi.useFakeTimers();
    vi.setSystemTime("2026-06-01T12:00:00Z");
    const onCutoffPassed = vi.fn();
    render(<DeliveryEstimate from="2026-06-04" cutoff="2026-06-01T12:00:30Z" onCutoffPassed={onCutoffPassed} />);
    act(() => void vi.advanceTimersByTime(60_000));
    expect(screen.queryByText("Thu, Jun 4")).not.toBeInTheDocument();
    expect(onCutoffPassed).toHaveBeenCalledTimes(1);
  });

  it("an empty code is not sent", async () => {
    const onDestinationChange = vi.fn();
    render(<DeliveryEstimate from="2026-06-04" onDestinationChange={onDestinationChange} />);
    await userEvent.click(screen.getByRole("button", { name: "See the date for your address" }));
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a postal or ZIP code");
    expect(onDestinationChange).not.toHaveBeenCalled();
  });

  it("Escape closes the form without changing anything", async () => {
    render(<DeliveryEstimate from="2026-06-04" destination="10001" onDestinationChange={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Change" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Change" })).toHaveFocus();
  });
});

describe("a11y", () => {
  it("zero axe violations, closed and editing", async () => {
    const { container } = render(<><DeliveryEstimate from="2026-06-04" destination="10001" onDestinationChange={() => {}} /><DeliveryEstimate loading /></>);
    expect(await axe(container)).toHaveNoViolations();
    await userEvent.click(screen.getByRole("button", { name: "Change" }));
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("bad data", () => {
  it("an unreadable first day means no date is promised", () => {
    const { container } = render(<DeliveryEstimate from="soon" to="2026-06-05" />);
    expect(container.querySelector("time")).toBeNull();
  });

  it("an unreadable last day or cutoff is left out", () => {
    const { container } = render(<DeliveryEstimate from="2026-06-03" to="later" cutoff="whenever" />);
    expect(container.querySelectorAll("time")).toHaveLength(1);
    expect(container).not.toHaveTextContent("NaN");
  });
});
