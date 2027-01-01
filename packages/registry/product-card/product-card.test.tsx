import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import type { Product } from "@/lib/commerce-types";
import { mug, tee, usd } from "@/lib/fixtures";
import { ProductCard } from "./product-card";

const allOos: Product = {
  ...tee,
  id: "prod_oos",
  variants: tee.variants.map((v) => ({ ...v, availableForSale: false })),
};

describe("states (context.json)", () => {
  it("default: image, title link, vendor, price, rating", () => {
    render(<ProductCard product={tee} locale="en-US" />);
    const link = screen.getByRole("link", { name: tee.title });
    expect(link).toHaveAttribute("href", "/products/heavyweight-organic-tee");
    expect(screen.getByRole("img")).toHaveAccessibleName(/black heavyweight tee/i);
    expect(screen.getByText("Field Supply")).toBeInTheDocument();
    expect(screen.getByText("$35.00")).toBeInTheDocument();
    expect(screen.getByText(/rated 4.6 out of 5 from 128 reviews/i)).toBeInTheDocument();
  });

  it("exactly one interactive element (the stretched link)", () => {
    render(<ProductCard product={tee} badge="New" />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("range prices use the short style by default", () => {
    render(<ProductCard product={mug} locale="en-US" />);
    expect(screen.getByText("From $18.00")).toBeInTheDocument();
  });

  it("outOfStock: text shown, image muted, still linkable", () => {
    render(<ProductCard product={allOos} />);
    expect(screen.getByText("Out of stock")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: allOos.title })).toBeInTheDocument();
  });

  it("noReviews: rating row omitted entirely (mug has count 0)", () => {
    render(<ProductCard product={mug} />);
    expect(screen.queryByText(/out of 5/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/[★☆]/)).not.toBeInTheDocument();
  });

  it("badge renders as text over the image", () => {
    render(<ProductCard product={tee} badge="-30%" />);
    expect(screen.getByText("-30%")).toBeInTheDocument();
  });

  it("explicit href wins over hrefBase", () => {
    render(<ProductCard product={tee} href="/x/custom" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/x/custom");
  });

  it("loading: aria-hidden skeleton with no link or img", () => {
    render(<ProductCard product={tee} loading />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});

describe("behavior contract", () => {
  it("title is a heading and names the link", () => {
    render(<ProductCard product={tee} />);
    const heading = screen.getByRole("heading", { level: 3 });
    expect(within(heading).getByRole("link")).toHaveAccessibleName(tee.title);
  });

  it("sale pricing delegates to the price component semantics", () => {
    const saleProduct: Product = {
      ...mug,
      priceRange: { min: usd(1800), max: usd(1800) },
    };
    render(<ProductCard product={saleProduct} locale="en-US" />);
    expect(screen.getByText("$18.00")).toBeInTheDocument();
  });

  it("star glyphs are aria-hidden with a text alternative", () => {
    const { container } = render(<ProductCard product={tee} />);
    const stars = container.querySelector('[aria-hidden="true"]:not(img)');
    expect(stars).not.toBeNull();
    expect(screen.getByText(/rated 4.6/i)).toHaveClass("sr-only");
  });
});

describe("a11y", () => {
  it("zero axe violations across states", async () => {
    const { container } = render(
      <ul className="grid list-none grid-cols-2 gap-4">
        <li><ProductCard product={tee} badge="New" /></li>
        <li><ProductCard product={allOos} /></li>
        <li><ProductCard product={mug} /></li>
        <li><ProductCard product={tee} loading /></li>
      </ul>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("bad data", () => {
  it("a score above five fills five stars instead of crashing", () => {
    render(<ProductCard product={{ ...tee, rating: { average: 8.7, count: 3 } }} />);
    expect(screen.getByText("★★★★★")).toBeInTheDocument();
    expect(screen.getByText("Rated 5 out of 5 from 3 reviews")).toBeInTheDocument();
  });
});
