"use client";

/**
 * A demo posed in one state, for looking at rather than using. It drives the
 * demo's own switches, so what you see is the real component, not a drawing.
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import { stateLabel } from "@/lib/state-label";
import { VISUALS } from "@/lib/component-visuals";
import type { StateRecipe } from "@/lib/component-visuals";
import { Demo, frameFor, frameStyle } from "./demo-frame";

const SWITCH = '[role="tablist"][aria-label="Component state"]';
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** querySelectorAll minus the demo's own state switcher. */
export function findParts(root: ParentNode, selector: string): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(selector)].filter((el) => !el.closest(SWITCH));
}

async function until<T>(read: () => T | null | undefined | false, timeout = 4000): Promise<T | null> {
  for (let waited = 0; waited < timeout; waited += 30) {
    const value = read();
    if (value) return value;
    await pause(30);
  }
  return null;
}

function press(el: HTMLElement) {
  // Radix tabs act on mousedown, everything else on click.
  el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
  el.click();
}

async function pose(root: HTMLElement, state: string, recipe: StateRecipe) {
  const switcher = await until(() => root.querySelector(SWITCH));
  const tab = recipe.tab ?? state;
  const button = [...(switcher?.querySelectorAll("button") ?? [])].find((b) => b.textContent === stateLabel(tab));
  if (!button) return;
  if (button.getAttribute("aria-selected") !== "true") {
    button.click();
    await pause(40);
  }
  for (const step of recipe.steps ?? []) {
    const selector = "click" in step ? step.click : step.type;
    const el = await until(() => findParts(root, selector)[0]);
    if (!el) return;
    if ("click" in step) {
      press(el);
    } else {
      const kind = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
      Object.getOwnPropertyDescriptor(kind.prototype, "value")!.set!.call(el, step.value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    await pause(40);
  }
}

/** True once the element has come within a screen of the viewport. */
export function useNear<T extends Element>(): [React.RefObject<T | null>, boolean] {
  const ref = React.useRef<T>(null);
  const [near, setNear] = React.useState(false);
  React.useEffect(() => {
    if (near || !ref.current) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), {
      rootMargin: "600px",
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near]);
  return [ref, near];
}

function usePose(name: string, state: string) {
  const live = React.useRef<HTMLDivElement>(null);
  const still = React.useRef<HTMLDivElement>(null);
  const started = React.useRef(false);

  React.useEffect(() => {
    // Once per mount, including Strict Mode's rehearsal: steps aren't idempotent.
    if (started.current || !live.current || !still.current) return;
    started.current = true;
    const from = live.current;
    const to = still.current;
    const recipe = VISUALS[name]?.recipes?.[state] ?? {};
    void (async () => {
      await pose(from, state, recipe);
      const { freeze } = recipe;
      if (!freeze) return;
      const caught = await until(() => {
        const copy = from.cloneNode(true) as HTMLElement;
        copy.querySelector(SWITCH)?.remove();
        return copy.textContent?.includes(freeze) ? copy : null;
      });
      if (!caught) return;
      to.replaceChildren(...caught.childNodes);
      to.hidden = false;
      from.hidden = true;
    })();
  }, [name, state]);

  return { live, still };
}

/** Remount with key={state} to change pose. */
function InlineSpecimen({ name, state, zoom }: { name: string; state: string; zoom?: number }) {
  const { live, still } = usePose(name, state);
  const { width, zoom: tileZoom } = frameFor(name);
  const card = "demo-frame shrink-0 rounded-2xl bg-card p-5 text-card-foreground shadow-sm ring-1 ring-foreground/5";
  const style = frameStyle(width, zoom ?? tileZoom);
  return (
    <div inert aria-hidden="true" data-specimen="" className="showcase max-w-full">
      <div ref={live} style={style} className={cn(card, "max-w-full")}>
        <Demo name={name} />
      </div>
      <div ref={still} hidden style={style} className={cn(card, "max-w-full")} />
    </div>
  );
}

export function Specimen({ name, state, zoom }: { name: string; state: string; zoom?: number }) {
  const frame = VISUALS[name]?.frame;
  if (!frame) return <InlineSpecimen name={name} state={state} zoom={zoom} />;
  const size = frame.states?.[state] ?? frame;
  return (
    <iframe
      inert
      aria-hidden="true"
      tabIndex={-1}
      title={`${name}: ${state}`}
      data-specimen=""
      src={`/frame/${name}#${state}`}
      style={{ width: size.width, height: size.height, zoom }}
      className="shrink-0 rounded-2xl bg-card shadow-sm ring-1 ring-foreground/5"
    />
  );
}

const noop = () => () => {};

/** What /frame/[name]#state renders inside that iframe. */
export function FrameSpecimen({ name }: { name: string }) {
  const state = React.useSyncExternalStore(noop, () => window.location.hash.slice(1) || "default", () => null);
  return state ? <PosedFrame name={name} state={state} /> : null;
}

function PosedFrame({ name, state }: { name: string; state: string }) {
  const { live, still } = usePose(name, state);
  return (
    <main className="showcase min-h-screen overflow-hidden bg-card p-4">
      <div ref={live} className="demo-frame">
        <Demo name={name} />
      </div>
      <div ref={still} hidden className="demo-frame" />
    </main>
  );
}

/** Natural width of a specimen before zoom, if it has a fixed one. */
export function specimenWidth(name: string, state: string): number | undefined {
  const frame = VISUALS[name]?.frame;
  return frame ? (frame.states?.[state] ?? frame).width : frameFor(name).width;
}
