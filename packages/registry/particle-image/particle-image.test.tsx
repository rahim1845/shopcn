import { fireEvent, render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { ParticleImage } from "./particle-image";

const image = { src: "/img/tee.webp", alt: "Black tee" };

describe("states (context.json)", () => {
  it("default: a normal image with its description", () => {
    render(<ParticleImage image={image} />);
    expect(screen.getByRole("img", { name: "Black tee" })).toHaveAttribute("src", "/img/tee.webp");
  });
  it("failed: keeps the description; a new photo gets its chance", () => {
    const { rerender } = render(<ParticleImage image={image} />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("img", { name: "Black tee" })).toHaveTextContent("Photo unavailable");
    rerender(<ParticleImage image={{ src: "/b.webp", alt: "Sand tee" }} />);
    expect(screen.getByRole("img", { name: "Sand tee" })).toHaveAttribute("src", "/b.webp");
  });
  it("loading: skeleton only", () => {
    render(<ParticleImage image={image} loading />);
    expect(screen.queryByRole("img")).toBeNull();
  });
});

it.each([
  ["it can't be drawn", { intersectionRatio: 0.5, boundingClientRect: { top: 100 } }],
  ["it was scrolled past", { intersectionRatio: 0.1, boundingClientRect: { top: -200 } }],
])("never leaves the photo hidden when %s", (_, entry) => {
  let seen: (entries: (typeof entry)[]) => void = () => {};
  vi.stubGlobal("IntersectionObserver", class {
    constructor(cb: typeof seen) { seen = cb; }
    observe() {}
    disconnect() {}
  });
  render(<ParticleImage image={image} />);
  const photo = screen.getByRole("img");
  expect(photo.style.opacity).toBe("0");
  seen([{ intersectionRatio: 0.1, boundingClientRect: { top: 700 } }]);
  expect(photo.style.opacity).toBe("0");
  seen([entry]);
  fireEvent.load(photo);
  expect(photo.style.opacity).toBe("");
  vi.unstubAllGlobals();
});

it("a11y: no violations", async () => {
  const { container } = render(<ParticleImage image={image} />);
  expect(await axe(container)).toHaveNoViolations();
});
