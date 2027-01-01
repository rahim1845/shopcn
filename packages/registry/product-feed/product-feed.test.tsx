import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bottle, tee, tote } from "@/lib/fixtures";
import { ProductFeed } from "./product-feed";

/** jsdom has no layout: each item is 100 wide and the row starts at the first. */
function layout(scrolled = () => 0) {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const row = this.parentElement?.className.includes("snap-mandatory");
    const at = row ? [...this.parentElement!.children].indexOf(this) * 100 - scrolled() : 0;
    return { left: at, top: at, width: 100, height: 100, right: at + 100, bottom: at + 100, x: at, y: at, toJSON() {} } as DOMRect;
  });
  const scrollBy = vi.fn();
  Element.prototype.scrollBy = scrollBy as never;
  return scrollBy;
}
afterEach(() => vi.restoreAllMocks());

const items = [{ product: tote, video: { src: "/a.mp4" } }, { product: tee, video: { src: "/b.mp4", captionsSrc: "/b.vtt" } }, { product: bottle }];
let play: ReturnType<typeof vi.fn>;
let pause: ReturnType<typeof vi.fn>;
beforeEach(() => {
  play = vi.fn(function (this: HTMLVideoElement) { return Promise.resolve(); });
  pause = vi.fn();
  HTMLMediaElement.prototype.play = play as never;
  HTMLMediaElement.prototype.pause = pause as never;
});

describe("states (context.json)", () => {
  it("default: every product is an article with a link and a button", () => {
    layout();
    render(<ProductFeed label="Shop the feed" items={items} onAdd={() => {}} />);
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getAllByRole("button", { name: "Add to cart" })).toHaveLength(3);
    expect(screen.getByRole("status")).toHaveTextContent("1 of 3");
  });
  it("soldOut: says so and can't be pressed", () => {
    const gone = { ...tote, variants: tote.variants.map((v) => ({ ...v, availableForSale: false })) };
    render(<ProductFeed label="Feed" items={[{ product: gone }]} onAdd={() => {}} />);
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  });
  it("loading: says so", () => {
    render(<ProductFeed label="Feed" items={[]} loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading products");
  });
});

describe("behavior", () => {
  it("plays only the one in view, without sound until asked", async () => {
    let at = 0;
    layout(() => at);
    const { container } = render(<ProductFeed label="Feed" items={items} />);
    const videos = container.querySelectorAll("video");
    expect(play.mock.instances).toEqual([videos[0]]);
    expect(videos[0]!.muted).toBe(true);
    at = 100;
    fireEvent.scroll(videos[0]!.closest(".snap-mandatory")!);
    await waitFor(() => expect(play.mock.instances.at(-1)).toBe(videos[1]));
    await userEvent.click(screen.getByRole("button", { name: "Turn sound on" }));
    expect(videos[1]!.muted).toBe(false);
  });
  it("pauses on request, and never starts by itself with intensity none", async () => {
    layout();
    const { unmount } = render(<ProductFeed label="Feed" items={items} />);
    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    unmount();
    play.mockClear();
    render(<ProductFeed label="Feed" items={items} intensity="none" />);
    expect(play).not.toHaveBeenCalled();
  });
  it("adds and saves the right product", async () => {
    layout();
    const onAdd = vi.fn();
    const onSave = vi.fn();
    render(<ProductFeed label="Feed" items={items} onAdd={onAdd} addedIds={[tee.id]} onSave={onSave} savedIds={[tote.id]} />);
    await userEvent.click(screen.getAllByRole("button", { name: "Add to cart" })[1]!);
    expect(onAdd).toHaveBeenCalledWith(bottle);
    expect(screen.getByRole("button", { name: "Added" })).toBeInTheDocument();
    const save = screen.getByRole("button", { name: `Save ${tote.title}` });
    expect(save).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(save);
    expect(onSave).toHaveBeenCalledWith(tote, false);
  });
});

it("a11y: no violations", async () => {
  layout();
  const { container } = render(<ProductFeed label="Feed" items={items} onAdd={() => {}} onSave={() => {}} />);
  // No preload: axe would wait for videos that jsdom never loads.
  expect(await axe(container, { preload: false })).toHaveNoViolations();
});
