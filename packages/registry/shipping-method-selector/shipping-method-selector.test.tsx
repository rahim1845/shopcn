import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import type { ShippingMethod } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { ShippingMethodSelector } from "./shipping-method-selector";

const methods: ShippingMethod[] = [
  { id: "standard", label: "Standard", price: usd(0), estimatedDelivery: "4–6 business days" },
  { id: "express", label: "Express", price: usd(1500), estimatedDelivery: "1–2 business days" },
];

describe("states (context.json)", () => {
  it("default: fieldset with legend and native radios carrying full labels", () => {
    render(<ShippingMethodSelector methods={methods} selectedId="express" locale="en-US" />);
    expect(screen.getByRole("group", { name: "Shipping method" })).toBeInTheDocument();
    const express = screen.getByRole("radio", { name: /express.*1–2 business days.*\$15\.00/i });
    expect(express).toBeChecked();
  });

  it("free: zero price renders 'Free', never $0.00", () => {
    render(<ShippingMethodSelector methods={methods} locale="en-US" />);
    expect(screen.getByRole("radio", { name: /standard.*free/i })).toBeInTheDocument();
    expect(screen.queryByText("$0.00")).not.toBeInTheDocument();
  });

  it("awaitingAddress: message instead of an empty fieldset", () => {
    render(<ShippingMethodSelector methods={[]} />);
    expect(screen.getByText(/enter your address/i)).toBeInTheDocument();
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("loading: busy skeletons, no radios", () => {
    render(<ShippingMethodSelector methods={methods} loading />);
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("selection emits the method id (controlled)", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<ShippingMethodSelector methods={methods} selectedId="standard" onSelect={onSelect} />);
    await user.click(screen.getByRole("radio", { name: /express/i }));
    expect(onSelect).toHaveBeenCalledWith("express");
  });

  it("native radio group: arrow keys move selection", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<ShippingMethodSelector methods={methods} selectedId="standard" onSelect={onSelect} />);
    screen.getByRole("radio", { name: /standard/i }).focus();
    await user.keyboard("{ArrowDown}");
    expect(onSelect).toHaveBeenCalledWith("express");
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <ShippingMethodSelector methods={methods} selectedId="standard" />
        <ShippingMethodSelector methods={[]} />
        <ShippingMethodSelector methods={methods} loading labels={{ legend: "Shipping (loading)" }} />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
