import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IntensityProvider, SPRING, Spring, burst, playPieces, useIntensity } from "./motion";
import type { Intensity } from "./motion";

describe("Spring", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("calm lands with almost no overshoot, bold clearly passes the target", () => {
    const peak = (config: typeof SPRING.calm) => {
      let top = 0;
      const spring = new Spring(0, (v) => (top = Math.max(top, v)));
      spring.to(100, config);
      vi.advanceTimersByTime(4000);
      expect(spring.value).toBe(100);
      return top;
    };
    expect(peak(SPRING.calm)).toBeLessThan(102);
    expect(peak(SPRING.bold)).toBeGreaterThan(110);
  });
  it("keeps its speed when sent somewhere else", () => {
    const spring = new Spring(0, () => {});
    spring.to(100);
    vi.advanceTimersByTime(80);
    const speed = spring.velocity;
    expect(speed).toBeGreaterThan(0);
    spring.to(0);
    expect(spring.velocity).toBe(speed);
  });
  it("stops asking for frames at rest", () => {
    const spring = new Spring(0, () => {});
    spring.to(10);
    vi.advanceTimersByTime(4000);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("useIntensity", () => {
  const Show = ({ own }: { own?: Intensity }) => <p>{useIntensity(own)}</p>;
  afterEach(() => void vi.unstubAllGlobals());

  it("calm by default, then the store's, then the component's own", () => {
    const { rerender } = render(<Show />);
    expect(screen.getByText("calm")).toBeInTheDocument();
    rerender(<IntensityProvider value="bold"><Show /></IntensityProvider>);
    expect(screen.getByText("bold")).toBeInTheDocument();
    rerender(<IntensityProvider value="bold"><Show own="none" /></IntensityProvider>);
    expect(screen.getByText("none")).toBeInTheDocument();
  });
  it("the system setting beats everything and is followed live", () => {
    let matches = true;
    let notify = () => {};
    vi.stubGlobal("matchMedia", () => ({
      get matches() { return matches; },
      addEventListener: (_: string, fn: () => void) => (notify = fn),
      removeEventListener: () => {},
    }));
    render(<Show own="bold" />);
    expect(screen.getByText("none")).toBeInTheDocument();
    matches = false;
    act(() => notify());
    expect(screen.getByText("bold")).toBeInTheDocument();
  });
});

describe("without a canvas", () => {
  it("burst does nothing and playPieces finishes at once", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const host = document.createElement("div");
    const image = document.createElement("img");
    host.append(image);
    expect(() => burst(host, { colors: ["red"] })()).not.toThrow();
    const done = vi.fn();
    playPieces(image, "in", "calm", done);
    expect(done).toHaveBeenCalledTimes(1);
    vi.restoreAllMocks();
  });
});
