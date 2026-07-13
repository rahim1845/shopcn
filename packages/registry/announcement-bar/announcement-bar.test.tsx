import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { AnnouncementBar } from "./announcement-bar";

describe("states + behavior (context.json)", () => {
  it("default: labeled aside landmark, NOT an alert", () => {
    render(<AnnouncementBar message="Free shipping over $75" />);
    expect(screen.getByRole("complementary", { name: "Announcement" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("withLink: single real link", () => {
    render(<AnnouncementBar message="Summer sale is live." href="/sale" linkLabel="Shop the sale" />);
    expect(screen.getByRole("link", { name: "Shop the sale" })).toHaveAttribute("href", "/sale");
  });

  it("dismiss: labeled button emits onDismiss; absent without the callback", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const { rerender } = render(<AnnouncementBar message="x" onDismiss={onDismiss} />);
    await user.click(screen.getByRole("button", { name: "Dismiss announcement" }));
    expect(onDismiss).toHaveBeenCalled();
    rerender(<AnnouncementBar message="x" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("loading: busy skeleton without the message", () => {
    render(<AnnouncementBar message="hidden" loading />);
    expect(screen.queryByText("hidden")).not.toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations (both intents)", async () => {
    const { container } = render(
      <>
        <AnnouncementBar message="Free shipping over $75" onDismiss={() => {}} />
        <AnnouncementBar message="Sale on now" intent="sale" href="/s" linkLabel="Shop" labels={{ region: "Sale announcement" }} />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
