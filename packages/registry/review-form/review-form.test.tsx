import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { ReviewForm } from "./review-form";

const text = "Soft, heavy, and it kept its shape.";
const post = () => userEvent.click(screen.getByRole("button", { name: "Post review" }));
async function fill() {
  await userEvent.click(screen.getByRole("radio", { name: "4 stars, Good" }));
  await userEvent.type(screen.getByLabelText("Your review"), ` ${text} `);
  await userEvent.type(screen.getByLabelText("Name shown with your review"), "Sam");
}

describe("states (context.json)", () => {
  it("default: named form, five stars, none chosen", () => {
    render(<ReviewForm productTitle="Tee" />);
    expect(screen.getByRole("form", { name: "Review Tee" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    for (const star of screen.getAllByRole("radio")) expect(star).not.toBeChecked();
  });

  it("invalid: a message per field, focus on the first", async () => {
    const onSubmit = vi.fn();
    render(<ReviewForm productTitle="Tee" onSubmit={onSubmit} />);
    await post();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("radio", { name: "1 star, Poor" })).toHaveFocus();
    expect(screen.getByLabelText("Your review")).toHaveAccessibleDescription(/Write at least 20 characters/);
    expect(screen.getByLabelText("Name shown with your review")).toHaveAccessibleDescription("Enter a name");
  });

  it("busy then success: sent once, trimmed, focus on the thank-you", async () => {
    let finish = () => {};
    const onSubmit = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(<ReviewForm productTitle="Tee" onSubmit={onSubmit} />);
    await fill();
    await post();
    await userEvent.click(screen.getByRole("button", { name: "Posting…" }));
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ rating: 4, headline: "", body: text, name: "Sam" });
    finish();
    await waitFor(() => expect(screen.getByRole("status")).toHaveFocus());
    expect(screen.getByRole("status")).toHaveTextContent("Thanks for your review");
  });

  it("error: keeps every word", async () => {
    render(<ReviewForm productTitle="Tee" onSubmit={() => Promise.reject(new Error("x"))} />);
    await fill();
    await post();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("wasn't posted"));
    expect(screen.getByLabelText("Your review")).toHaveValue(` ${text} `);
    expect(screen.getByRole("radio", { name: "4 stars, Good" })).toBeChecked();
  });

  it("loading", () => {
    render(<ReviewForm productTitle="Tee" loading />);
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("stars work with arrow keys", async () => {
    render(<ReviewForm productTitle="Tee" defaultRating={3} />);
    await userEvent.tab();
    expect(screen.getByRole("radio", { name: "3 stars, Average" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "4 stars, Good" })).toBeChecked();
  });

  it("a message clears as soon as its field changes", async () => {
    render(<ReviewForm productTitle="Tee" />);
    await post();
    await userEvent.click(screen.getByRole("radio", { name: "5 stars, Excellent" }));
    expect(screen.queryByText("Choose a star rating")).not.toBeInTheDocument();
    expect(screen.getByText("Enter a name")).toBeInTheDocument();
  });

  it("counts characters only near the limit", async () => {
    render(<ReviewForm productTitle="Tee" maxLength={120} />);
    expect(screen.queryByText(/characters left/)).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Your review"), "a".repeat(30));
    expect(screen.getByText("90 characters left")).toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations, clean and with errors", async () => {
    const { container } = render(<ReviewForm productTitle="Tee" />);
    expect(await axe(container)).toHaveNoViolations();
    await post();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("bad data", () => {
  it.each([9, 2.5, -1, Number.NaN])("a default of %s stars counts as none chosen", async (stars) => {
    const onSubmit = vi.fn();
    render(<ReviewForm productTitle="Tee" defaultRating={stars} onSubmit={onSubmit} />);
    for (const star of screen.getAllByRole("radio")) expect(star).not.toBeChecked();
    await post();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getAllByRole("radio").some((star) => star === document.activeElement)).toBe(true);
  });
});
