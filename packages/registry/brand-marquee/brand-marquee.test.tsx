import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { BrandMarquee } from "./brand-marquee";

const brands = [{ name: "Halden" }, { name: "Norrland", href: "/norrland" }];

describe("states (context.json)", () => {
  it("default: each brand is there once for screen readers", () => {
    render(<BrandMarquee label="Brands" brands={brands} />);
    expect(screen.getByRole("region", { name: "Brands" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
  it("links: one reachable link, copies are skipped by Tab", () => {
    const { container } = render(<BrandMarquee label="Brands" brands={brands} />);
    expect(screen.getAllByRole("link", { name: "Norrland" })).toHaveLength(1);
    const all = [...container.querySelectorAll("a")];
    expect(all.length).toBeGreaterThan(1);
    expect(all.slice(1).every((a) => a.tabIndex === -1)).toBe(true);
  });
  it("loading: skeleton only", () => {
    render(<BrandMarquee label="Brands" brands={brands} loading />);
    expect(screen.queryByRole("region")).toBeNull();
  });
});

describe("behavior", () => {
  it("can be stopped and started", async () => {
    render(<BrandMarquee label="Brands" brands={brands} />);
    await userEvent.click(screen.getByRole("button", { name: "Stop moving" }));
    expect(screen.getByRole("button", { name: "Start moving" })).toBeInTheDocument();
  });
  it("none: one still list, nothing to stop", () => {
    const { container } = render(<BrandMarquee label="Brands" brands={brands} intensity="none" />);
    expect(container.querySelectorAll("ul")).toHaveLength(1);
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("shows nothing without brands", () => {
    const { container } = render(<BrandMarquee label="Brands" brands={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

it("a11y: no violations", async () => {
  const { container } = render(<BrandMarquee label="Brands" brands={brands} />);
  expect(await axe(container)).toHaveNoViolations();
});
