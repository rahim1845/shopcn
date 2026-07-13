import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { SearchBar } from "./search-bar";

describe("states (context.json)", () => {
  it("default: search landmark, labeled input, no clear button", () => {
    render(<SearchBar />);
    expect(screen.getByRole("search")).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Search products" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  });

  it("filled: clear appears, clears, and returns focus to the input", async () => {
    const user = userEvent.setup();
    render(<SearchBar />);
    const input = screen.getByRole("searchbox");
    await user.type(input, "tee");
    const clear = screen.getByRole("button", { name: "Clear search" });
    await user.click(clear);
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
  });

  it("searching announces politely", () => {
    render(<SearchBar searching />);
    expect(screen.getByRole("status")).toHaveTextContent("Searching…");
  });

  it("disabled + loading", () => {
    const { rerender } = render(<SearchBar disabled />);
    expect(screen.getByRole("searchbox")).toBeDisabled();
    rerender(<SearchBar loading />);
    expect(screen.queryByRole("search")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("Enter submits the trimmed query; empty submits are swallowed", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);
    const input = screen.getByRole("searchbox");
    await user.type(input, "{Enter}");
    expect(onSearch).not.toHaveBeenCalled();
    await user.type(input, "  heavyweight tee  {Enter}");
    expect(onSearch).toHaveBeenCalledWith("heavyweight tee");
  });

  it("submit button submits too; controlled mode respects value prop", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onValueChange = vi.fn();
    render(<SearchBar value="mug" onValueChange={onValueChange} onSearch={onSearch} />);
    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(onSearch).toHaveBeenCalledWith("mug");
    await user.type(screen.getByRole("searchbox"), "s");
    expect(onValueChange).toHaveBeenCalledWith("mugs");
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(<SearchBar searching />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
