import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { PaginationLoadMore } from "./pagination-load-more";

describe("states (context.json)", () => {
  it("default: progress text + active button", () => {
    render(<PaginationLoadMore shownCount={24} totalCount={96} />);
    expect(screen.getByText("Showing 24 of 96 products")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Load more" })).toBeInTheDocument();
  });

  it("loadingMore: aria-disabled busy button, focus preserved", async () => {
    const user = userEvent.setup();
    const onLoadMore = vi.fn();
    render(<PaginationLoadMore shownCount={24} totalCount={96} loadingMore onLoadMore={onLoadMore} />);
    const button = screen.getByRole("button", { name: "Loading…" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    await user.click(button);
    expect(onLoadMore).not.toHaveBeenCalled(); // guarded while busy
  });

  it("complete: button gone, progress remains", () => {
    render(<PaginationLoadMore shownCount={96} totalCount={96} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("Showing 96 of 96 products")).toBeInTheDocument();
  });

  it("loading: skeleton, nothing interactive", () => {
    render(<PaginationLoadMore shownCount={0} totalCount={0} loading />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("emits onLoadMore and announces the appended delta", async () => {
    const user = userEvent.setup();
    const onLoadMore = vi.fn();
    const { rerender } = render(
      <PaginationLoadMore shownCount={24} totalCount={96} onLoadMore={onLoadMore} />
    );
    await user.click(screen.getByRole("button", { name: "Load more" }));
    expect(onLoadMore).toHaveBeenCalled();
    rerender(<PaginationLoadMore shownCount={36} totalCount={96} onLoadMore={onLoadMore} />);
    expect(screen.getByRole("status")).toHaveTextContent("12 more products loaded");
  });

  it("custom noun flows through progress and announcements", () => {
    render(
      <PaginationLoadMore shownCount={5} totalCount={20} labels={{ noun: "reviews" }} />
    );
    expect(screen.getByText("Showing 5 of 20 reviews")).toBeInTheDocument();
  });

  it("shownCount never displays above total", () => {
    render(<PaginationLoadMore shownCount={99} totalCount={96} />);
    expect(screen.getByText("Showing 96 of 96 products")).toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(
      <>
        <PaginationLoadMore shownCount={24} totalCount={96} />
        <PaginationLoadMore shownCount={96} totalCount={96} />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
