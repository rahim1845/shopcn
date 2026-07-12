import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { usd } from "@/lib/fixtures";
import { formatMoney, Price } from "./price";

describe("formatMoney", () => {
  it("formats minor units per currency (USD 2 digits, JPY 0)", () => {
    expect(formatMoney(usd(1999), "en-US")).toBe("$19.99");
    expect(formatMoney({ amount: 500, currencyCode: "JPY" }, "en-US")).toBe("¥500");
  });

  it("respects locale symbol placement", () => {
    const eur = formatMoney({ amount: 1050, currencyCode: "EUR" }, "de-DE");
    expect(eur).toContain("10,50");
    expect(eur).toContain("€");
  });

  it("falls back instead of throwing on invalid currency codes", () => {
    expect(formatMoney({ amount: 1000, currencyCode: "NOPE" }, "en-US")).toBe(
      "NOPE 10.00"
    );
  });
});

describe("states (context.json)", () => {
  it("default: single formatted price", () => {
    render(<Price value={{ current: usd(3500) }} locale="en-US" />);
    expect(screen.getByText("$35.00")).toBeInTheDocument();
    expect(screen.queryByText(/original price/i)).not.toBeInTheDocument();
  });

  it("sale: labeled current + struck original", () => {
    const { container } = render(
      <Price value={{ current: usd(3500), compareAt: usd(4500) }} locale="en-US" />
    );
    expect(screen.getByText(/current price/i)).toBeInTheDocument();
    const struck = container.querySelector("s");
    expect(struck).toHaveTextContent("$45.00");
    expect(struck).toHaveTextContent(/original price/i);
  });

  it("sale is IGNORED when compareAt is not higher (data error tolerance)", () => {
    const { container } = render(
      <Price value={{ current: usd(3500), compareAt: usd(3500) }} locale="en-US" />
    );
    expect(container.querySelector("s")).not.toBeInTheDocument();
    expect(screen.queryByText(/current price/i)).not.toBeInTheDocument();
  });

  it("sale is ignored across mismatched currencies", () => {
    const { container } = render(
      <Price
        value={{ current: usd(3500), compareAt: { amount: 4500, currencyCode: "EUR" } }}
        locale="en-US"
      />
    );
    expect(container.querySelector("s")).not.toBeInTheDocument();
  });

  it("range: full and short styles; collapses when min = max", () => {
    const range = { min: usd(2900), max: usd(4900) };
    const { rerender } = render(<Price value={range} locale="en-US" />);
    expect(screen.getByText("$29.00 – $49.00")).toBeInTheDocument();
    rerender(<Price value={range} rangeStyle="short" locale="en-US" />);
    expect(screen.getByText("From $29.00")).toBeInTheDocument();
    rerender(<Price value={{ min: usd(2900), max: usd(2900) }} locale="en-US" />);
    expect(screen.getByText("$29.00")).toBeInTheDocument();
  });

  it("unitPriced: per-measure suffix", () => {
    render(
      <Price
        value={{
          current: { amount: 250, currencyCode: "EUR" },
          unitPrice: { amount: { amount: 100, currencyCode: "EUR" }, unit: "100 ml" },
        }}
        locale="en-US"
      />
    );
    expect(screen.getByText(/\/ 100 ml/)).toBeInTheDocument();
  });

  it("loading: aria-hidden skeleton, no fake amount", () => {
    const { container } = render(<Price value={usd(1)} loading locale="en-US" />);
    expect(container.textContent).not.toMatch(/\$/);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });

  it("bare Money renders plainly", () => {
    render(<Price value={usd(1800)} locale="en-US" />);
    expect(screen.getByText("$18.00")).toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <p>
        <Price value={{ current: usd(3500), compareAt: usd(4500) }} locale="en-US" />
        <Price value={{ min: usd(2900), max: usd(4900) }} locale="en-US" />
        <Price value={usd(1)} loading locale="en-US" />
      </p>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
