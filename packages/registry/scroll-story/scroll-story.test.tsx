import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScrollStory } from "./scroll-story";

const steps = ["Canvas", "Wax", "Carry"].map((title) => ({ id: title, title, text: `About ${title}`, image: { src: `/${title}.webp`, alt: `${title} photo` } }));
afterEach(() => vi.restoreAllMocks());

describe("states (context.json)", () => {
  it("default: all words are there, only the first photo is exposed", () => {
    render(<ScrollStory title="How it's made" steps={steps}><a href="/buy">Buy</a></ScrollStory>);
    expect(screen.getByRole("region", { name: "How it's made" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getAllByRole("img").map((i) => i.getAttribute("alt"))).toEqual(["Canvas photo"]);
    expect(screen.getByRole("link", { name: "Buy" })).toBeInTheDocument();
  });
  it("loading: skeleton only", () => {
    render(<ScrollStory title="How" steps={steps} loading />);
    expect(screen.queryByRole("region")).toBeNull();
  });
});

it("the photo follows the step beside it, in any scroll box", async () => {
  let scrolled = 0;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const i = this.tagName === "LI" ? [...this.parentElement!.children].indexOf(this) : -1;
    const top = i < 0 ? 0 : i * 400 - scrolled;
    const left = i < 0 ? 0 : 500;
    return { left, right: left + 400, top, bottom: top + 400, width: 400, height: 400 } as DOMRect;
  });
  render(<div data-testid="box"><ScrollStory title="How" steps={steps} /></div>);
  scrolled = 450;
  fireEvent.scroll(screen.getByTestId("box"));
  await waitFor(() => expect(screen.getByRole("img")).toHaveAttribute("alt", "Wax photo"));
  expect(screen.getAllByRole("listitem")[1]).toHaveAttribute("aria-current", "step");
});

it("a11y: no violations", async () => {
  const { container } = render(<ScrollStory title="How" steps={steps} />);
  expect(await axe(container)).toHaveNoViolations();
});
