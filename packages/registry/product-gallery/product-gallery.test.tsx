import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import type { Image } from "@/lib/commerce-types";
import { ProductGallery } from "./product-gallery";

const images: Image[] = [
  { src: "/a.jpg", alt: "Front view" },
  { src: "/b.jpg", alt: "Back view" },
  { src: "/c.jpg", alt: "Detail view" },
];

describe("states (context.json)", () => {
  it("default: tablist of thumbnails, first image active in the panel", () => {
    render(<ProductGallery images={images} />);
    expect(screen.getByRole("tablist", { name: "Product images" })).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("tab", { name: "Front view" })).toHaveAttribute("aria-selected", "true");
    expect(within(screen.getByRole("tabpanel")).getByAltText("Front view")).toBeInTheDocument();
  });

  it("selected: clicking a thumbnail swaps the panel and emits", async () => {
    const user = userEvent.setup();
    const onImageChange = vi.fn();
    render(<ProductGallery images={images} onImageChange={onImageChange} />);
    await user.click(screen.getByRole("tab", { name: "Back view" }));
    expect(onImageChange).toHaveBeenCalledWith(1);
    expect(screen.getByRole("tab", { name: "Back view" })).toHaveAttribute("aria-selected", "true");
  });

  it("variantDriven: activeImageSrc positions the gallery; browsing still works after", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<ProductGallery images={images} />);
    rerender(<ProductGallery images={images} activeImageSrc="/c.jpg" />);
    expect(screen.getByRole("tab", { name: "Detail view" })).toHaveAttribute("aria-selected", "true");
    await user.click(screen.getByRole("tab", { name: "Front view" }));
    expect(screen.getByRole("tab", { name: "Front view" })).toHaveAttribute("aria-selected", "true");
  });

  it("single image: no tablist", () => {
    render(<ProductGallery images={[images[0]!]} />);
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.getByRole("tabpanel")).toBeInTheDocument();
  });

  it("loading: busy skeleton, no tabs; empty images render nothing", () => {
    const { container, rerender } = render(<ProductGallery images={images} loading />);
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    rerender(<ProductGallery images={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("keyboard (APG tabs)", () => {
  it("arrows move with automatic activation and wrap; Home/End jump", async () => {
    const user = userEvent.setup();
    render(<ProductGallery images={images} />);
    await user.tab();
    expect(screen.getByRole("tab", { name: "Front view" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Back view" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Back view" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Detail view" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowRight}"); // wraps
    expect(screen.getByRole("tab", { name: "Front view" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Front view" })).toHaveFocus();
  });

  it("only the active thumbnail is in the tab order (roving tabindex)", () => {
    render(<ProductGallery images={images} />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs.filter((t) => t.tabIndex === 0)).toHaveLength(1);
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <>
        <ProductGallery images={images} />
        <ProductGallery images={[images[0]!]} />
        <ProductGallery images={images} loading />
      </>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
