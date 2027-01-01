import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { giftCard, tee } from "@/lib/fixtures";
import { getValueState, resolveVariant, VariantSelector } from "./variant-selector";

const groupFor = (name: string) => screen.getByRole("radiogroup", { name });
const chipIn = (groupName: string, value: string) =>
  within(groupFor(groupName)).getByRole("radio", { name: new RegExp(value) });

describe("availability logic", () => {
  it("distinguishes available / combination-unavailable / out-of-stock", () => {
    // no selections: Sand is available somewhere, Clay never is
    expect(getValueState(tee, {}, "Color", "Sand")).toBe("available");
    expect(getValueState(tee, {}, "Color", "Clay")).toBe("outOfStock");
    // with Size L selected, Sand (Sand/L OOS) becomes combination-unavailable
    expect(getValueState(tee, { Size: "L" }, "Color", "Sand")).toBe(
      "combinationUnavailable"
    );
    expect(getValueState(tee, { Size: "M" }, "Color", "Sand")).toBe("available");
  });

  it("resolves only complete, purchasable selections", () => {
    expect(resolveVariant(tee, { Color: "Black" })).toBeNull();
    expect(resolveVariant(tee, { Color: "Black", Size: "M" })?.id).toBe("v_black_m");
    expect(resolveVariant(tee, { Color: "Sand", Size: "L" })).toBeNull(); // OOS
  });
});

describe("rendering & states (context.json states)", () => {
  it("renders one labeled radiogroup per option axis", () => {
    render(<VariantSelector product={tee} />);
    expect(groupFor("Color")).toBeInTheDocument();
    expect(groupFor("Size")).toBeInTheDocument();
    expect(within(groupFor("Color")).getAllByRole("radio")).toHaveLength(3);
  });

  it("marks each axis radiogroup as required for assistive tech", () => {
    render(<VariantSelector product={tee} />);
    expect(groupFor("Color")).toHaveAttribute("aria-required", "true");
    expect(groupFor("Size")).toHaveAttribute("aria-required", "true");
  });

  it("never hides unavailable values — disables with a reason instead", () => {
    render(<VariantSelector product={tee} />);
    const clay = chipIn("Color", "Clay");
    expect(clay).toBeVisible();
    expect(clay).toHaveAttribute("aria-disabled", "true");
    expect(clay).toHaveAccessibleDescription("Out of stock");
  });

  it("re-filters OTHER axes on selection and distinguishes the reason", async () => {
    const user = userEvent.setup();
    render(<VariantSelector product={tee} />);
    await user.click(chipIn("Size", "L"));
    const sand = chipIn("Color", "Sand");
    expect(sand).toHaveAttribute("aria-disabled", "true");
    expect(sand).toHaveAccessibleDescription("Unavailable with current selection");
    // out-of-stock reason stays distinct
    expect(chipIn("Color", "Clay")).toHaveAccessibleDescription("Out of stock");
  });

  it("echoes the selected value as text next to the axis label", async () => {
    const user = userEvent.setup();
    render(<VariantSelector product={tee} />);
    await user.click(chipIn("Color", "Black"));
    expect(screen.getByText("Color").parentElement ?? screen.getByText("Color"))
      .toHaveTextContent(/Black/);
  });

  it("selected state: aria-checked and never auto-changed by other axes", async () => {
    const user = userEvent.setup();
    render(<VariantSelector product={tee} />);
    await user.click(chipIn("Size", "M"));
    await user.click(chipIn("Color", "Black"));
    expect(chipIn("Size", "M")).toHaveAttribute("aria-checked", "true");
    await user.click(chipIn("Size", "S"));
    expect(chipIn("Color", "Black")).toHaveAttribute("aria-checked", "true");
  });

  it("loading state renders busy skeletons without radios", () => {
    render(<VariantSelector product={tee} loading />);
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Loading options")).toHaveAttribute(
      "aria-busy",
      "true"
    );
  });

  it("renders nothing for products without option axes", () => {
    const { container } = render(<VariantSelector product={giftCard} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("behavior contract (context.json behavior)", () => {
  it("emits the resolved variant when the selection completes", async () => {
    const user = userEvent.setup();
    const onVariantChange = vi.fn();
    render(<VariantSelector product={tee} onVariantChange={onVariantChange} />);
    await user.click(chipIn("Color", "Black"));
    expect(onVariantChange).not.toHaveBeenCalled(); // partial selection
    await user.click(chipIn("Size", "M"));
    expect(onVariantChange).toHaveBeenCalledTimes(1);
    const [variant, options] = onVariantChange.mock.calls[0]!;
    expect(variant.id).toBe("v_black_m");
    expect(options).toEqual([
      { name: "Color", value: "Black" },
      { name: "Size", value: "M" },
    ]);
  });

  it("clicking an unavailable chip does not select it", async () => {
    const user = userEvent.setup();
    const onVariantChange = vi.fn();
    render(<VariantSelector product={tee} onVariantChange={onVariantChange} />);
    await user.click(chipIn("Color", "Clay"));
    expect(chipIn("Color", "Clay")).toHaveAttribute("aria-checked", "false");
    expect(onVariantChange).not.toHaveBeenCalled();
  });

  it("preselects from defaultVariantId and emits once on mount", () => {
    const onVariantChange = vi.fn();
    render(
      <VariantSelector
        product={tee}
        defaultVariantId="v_black_m"
        onVariantChange={onVariantChange}
      />
    );
    expect(chipIn("Color", "Black")).toHaveAttribute("aria-checked", "true");
    expect(onVariantChange).toHaveBeenCalledTimes(1);
    expect(onVariantChange.mock.calls[0]![0].id).toBe("v_black_m");
  });

  it("emits null and warns when a preselected combination is unpurchasable", () => {
    const onVariantChange = vi.fn();
    render(
      <VariantSelector
        product={tee}
        defaultVariantId="v_sand_l"
        onVariantChange={onVariantChange}
      />
    );
    expect(onVariantChange).toHaveBeenCalledWith(null, expect.any(Array));
    expect(screen.getByRole("status")).toHaveTextContent(/isn't available/i);
  });
});

describe("keyboard (APG radio group)", () => {
  it("Tab enters the group at the checked chip", async () => {
    const user = userEvent.setup();
    render(<VariantSelector product={tee} defaultVariantId="v_black_m" />);
    await user.tab(); // Color group: Black checked
    expect(chipIn("Color", "Black")).toHaveFocus();
    await user.tab(); // Size group: M checked
    expect(chipIn("Size", "M")).toHaveFocus();
  });

  it("ArrowRight moves and selects the next available chip, wrapping", async () => {
    const user = userEvent.setup();
    render(<VariantSelector product={tee} />);
    await user.tab();
    expect(chipIn("Color", "Black")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(chipIn("Color", "Sand")).toHaveFocus();
    expect(chipIn("Color", "Sand")).toHaveAttribute("aria-checked", "true");
    // next is Clay (OOS): focus reaches it, selection does NOT move
    await user.keyboard("{ArrowRight}");
    expect(chipIn("Color", "Clay")).toHaveFocus();
    expect(chipIn("Color", "Sand")).toHaveAttribute("aria-checked", "true");
    // wraps from last back to first
    await user.keyboard("{ArrowRight}");
    expect(chipIn("Color", "Black")).toHaveFocus();
    expect(chipIn("Color", "Black")).toHaveAttribute("aria-checked", "true");
  });

  it("ArrowLeft wraps backwards; Space selects the focused chip", async () => {
    const user = userEvent.setup();
    render(<VariantSelector product={tee} />);
    await user.tab();
    await user.keyboard("{ArrowLeft}"); // wraps to Clay (last, OOS) — focus only
    expect(chipIn("Color", "Clay")).toHaveFocus();
    await user.keyboard(" "); // Space on unavailable: no selection
    expect(chipIn("Color", "Clay")).toHaveAttribute("aria-checked", "false");
    await user.keyboard("{ArrowLeft}");
    expect(chipIn("Color", "Sand")).toHaveFocus();
    expect(chipIn("Color", "Sand")).toHaveAttribute("aria-checked", "true");
  });

  it("flips ArrowLeft/ArrowRight under dir=rtl", async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <VariantSelector product={tee} />
      </div>
    );
    await user.tab();
    expect(chipIn("Color", "Black")).toHaveFocus();
    await user.keyboard("{ArrowLeft}"); // visually "next" in RTL
    expect(chipIn("Color", "Sand")).toHaveFocus();
    expect(chipIn("Color", "Sand")).toHaveAttribute("aria-checked", "true");
  });
});

describe("a11y", () => {
  it("has zero axe violations (default, selected, warning states)", async () => {
    const { container } = render(
      <>
        <VariantSelector product={tee} />
        <VariantSelector product={tee} defaultVariantId="v_black_m" />
        <VariantSelector product={tee} defaultVariantId="v_sand_l" />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("has zero axe violations while loading", async () => {
    const { container } = render(<VariantSelector product={tee} loading />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("everything sold out", () => {
  it("each axis keeps one tab stop, so the reason can be reached", () => {
    const soldOut = { ...tee, variants: tee.variants.map((v) => ({ ...v, availableForSale: false })) };
    render(<VariantSelector product={soldOut} />);
    for (const group of screen.getAllByRole("radiogroup")) {
      const stops = within(group).getAllByRole("radio").filter((chip) => chip.tabIndex === 0);
      expect(stops).toHaveLength(1);
    }
  });
});
