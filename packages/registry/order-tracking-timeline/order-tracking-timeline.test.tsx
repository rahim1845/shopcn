import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import type { FulfillmentEvent } from "@/lib/commerce-types";
import { OrderTrackingTimeline } from "./order-tracking-timeline";

const events: FulfillmentEvent[] = [
  { status: "processing", label: "Order confirmed", timestamp: "2026-07-10T14:32:00Z" },
  { status: "shipped", label: "Package left the warehouse", timestamp: "2026-07-11T09:10:00Z", description: "Handed to carrier" },
];

describe("states (context.json)", () => {
  it("default: ordered list, latest event aria-current, time elements", () => {
    render(<OrderTrackingTimeline events={events} locale="en-US" />);
    const list = screen.getByRole("list", { name: "Order progress" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0]).not.toHaveAttribute("aria-current");
    const time = within(items[0]!).getByText(/Jul 10, 2026/);
    expect(time.tagName).toBe("TIME");
    expect(time).toHaveAttribute("dateTime", "2026-07-10T14:32:00Z");
  });

  it("withUpcoming: expected steps render muted after events", () => {
    render(<OrderTrackingTimeline events={events} expectedSteps={["Out for delivery", "Delivered"]} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText("Delivered")).toBeInTheDocument();
    // upcoming steps are not current
    expect(screen.getByText("Delivered").closest("li")).not.toHaveAttribute("aria-current");
  });

  it("empty: single preparing step marked current", () => {
    render(<OrderTrackingTimeline events={[]} />);
    const item = screen.getByRole("listitem");
    expect(item).toHaveAttribute("aria-current", "step");
    expect(item).toHaveTextContent("Preparing your order");
  });

  it("tracking link renders only with BOTH number and url, with noopener", () => {
    const { rerender } = render(
      <OrderTrackingTimeline events={events} trackingNumber="1Z999" trackingUrl="https://carrier.example/1Z999" />
    );
    const link = screen.getByRole("link", { name: "Track with carrier — 1Z999" });
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    rerender(<OrderTrackingTimeline events={events} trackingNumber="1Z999" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("loading: busy skeleton", () => {
    render(<OrderTrackingTimeline events={events} loading />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(
      <OrderTrackingTimeline
        events={events}
        expectedSteps={["Delivered"]}
        trackingNumber="1Z"
        trackingUrl="https://x.example"
      />
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("bad data", () => {
  it.each(["javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,x", "http://"])(
    "%s is never turned into a link",
    (url) => {
      render(<OrderTrackingTimeline events={events} trackingNumber="1Z" trackingUrl={url} />);
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
    }
  );

  it("an event without a readable time keeps its label", () => {
    const { container } = render(<OrderTrackingTimeline events={[{ ...events[0]!, timestamp: "" }]} />);
    expect(screen.getByText(events[0]!.label)).toBeInTheDocument();
    expect(container.querySelector("time")).toBeNull();
  });
});
