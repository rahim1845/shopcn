import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { CategoryCard } from "./category-card";

describe("states + behavior (context.json)", () => {
  it("default: one stretched link named by the label; heading; count", () => {
    render(
      <CategoryCard
        label="Apparel"
        href="/c/apparel"
        image={{ src: "/img/tee.webp", alt: "" }}
        productCount={24}
      />
    );
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("Apparel");
    expect(links[0]).toHaveAttribute("href", "/c/apparel");
    expect(screen.getByRole("heading", { name: "Apparel" })).toBeInTheDocument();
    expect(screen.getByText("24 products")).toBeInTheDocument();
  });

  it("decorative image keeps empty alt without breaking the link name", () => {
    render(<CategoryCard label="Mugs" href="/c/mugs" image={{ src: "/img/mug.webp", alt: "" }} />);
    expect(screen.getByRole("link")).toHaveAccessibleName("Mugs");
    expect(screen.queryByRole("img")).not.toBeInTheDocument(); // empty alt = presentation
  });

  it("noImage: text-only tile keeps identical semantics", () => {
    render(<CategoryCard label="Gift cards" href="/c/gift" />);
    expect(screen.getByRole("link", { name: "Gift cards" })).toBeInTheDocument();
  });

  it("loading: aria-hidden skeleton, no link", () => {
    render(<CategoryCard label="Apparel" href="/c/apparel" loading />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("singular count copy", () => {
    render(<CategoryCard label="One" href="/c/one" productCount={1} />);
    expect(screen.getByText("1 product")).toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(
      <ul className="grid list-none grid-cols-2 gap-4">
        <li><CategoryCard label="Apparel" href="#" image={{ src: "/img/tee.webp", alt: "" }} productCount={24} /></li>
        <li><CategoryCard label="Gift cards" href="#" /></li>
        <li><CategoryCard label="Loading" href="#" loading /></li>
      </ul>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
