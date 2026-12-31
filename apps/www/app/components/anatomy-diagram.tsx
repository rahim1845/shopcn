"use client";

/**
 * Anatomy as a labelled diagram: the live component in the middle, each part
 * from context.json beside it with a line to the real element. Positions are
 * measured, not drawn, so the diagram follows theme, radius and content.
 * Parts the picture can't show (screen-reader text, other states) are listed
 * under it, with a way to bring them into view when one exists.
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import { VISUALS } from "@/lib/component-visuals";
import { frameFor } from "./demo-frame";
import { findParts, Specimen, specimenWidth, useNear } from "./specimen";

interface Part {
  part: string;
  role: string;
}
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Pointer height. */
  at: number;
}
interface Layout {
  /** Labels beside the drawing, instead of numbered pins and a list below. */
  wide: boolean;
  pins: { x: number; y: number; toX: number; toY: number }[];
  boxes: (Box | "heard" | null)[];
  side: ("left" | "right")[];
  top: number[];
  height: number;
  frame: Box;
}

const WIDE = 720;
const GAP = 14;
/** Centre-to-centre distance that keeps two pins apart. */
const PIN = 25;
/** Room kept around the drawing for pins. */
const GUTTER = 32;

const sideWidth = (width: number) => Math.min(290, Math.max(190, width * 0.255));

/** Box around the text a sighted visitor sees in `el`; null if there is none. */
function textRect(el: HTMLElement): DOMRect | null {
  const box = el.getBoundingClientRect();
  const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent?.trim() || node.parentElement?.closest(".sr-only")) continue;
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(node);
    const r = range.getBoundingClientRect();
    left = Math.min(left, r.left);
    top = Math.min(top, r.top);
    right = Math.max(right, r.right);
    bottom = Math.max(bottom, r.bottom);
  }
  // Truncated text runs past its box.
  right = Math.min(right, box.right);
  return right > left ? new DOMRect(left, top, right - left, bottom - top) : null;
}

/** Pushes sorted positions apart to PIN, staying inside [min, max]. */
function spread(wanted: number[], min: number, max: number): number[] {
  const out = [...wanted];
  for (let i = 0; i < out.length; i++) out[i] = Math.max(out[i]!, i ? out[i - 1]! + PIN : min);
  for (let i = out.length - 1, limit = max; i >= 0; i--, limit = out[i + 1]! - PIN) out[i] = Math.min(out[i]!, limit);
  return out;
}

/** Finds each part on screen, relative to `stage`. */
function locate(stage: HTMLElement, name: string, state: string): { boxes: Layout["boxes"]; frame: Box } | null {
  const specimen = stage.querySelector<HTMLElement>("[data-specimen]");
  if (!specimen) return null;
  const origin = stage.getBoundingClientRect();
  const outer = specimen.getBoundingClientRect();
  let root: ParentNode = specimen;
  let offset = { x: -origin.left, y: -origin.top, scale: 1 };
  if (specimen instanceof HTMLIFrameElement) {
    const body = specimen.contentDocument?.body;
    if (!body) return null;
    root = body;
    // Coordinates inside the frame are its own; scale them by the zoom outside.
    const scale = outer.width / (specimen.contentWindow?.innerWidth || outer.width);
    offset = { x: outer.left - origin.left, y: outer.top - origin.top, scale };
  }

  const place = (r: DOMRect, y = 0.5): Box => {
    const h = r.height * offset.scale;
    const top = r.top * offset.scale + offset.y;
    return { x: r.left * offset.scale + offset.x, y: top, w: r.width * offset.scale, h, at: top + h * y };
  };

  const boxes = (VISUALS[name]?.parts ?? []).map((pointer) => {
    if (!pointer.sel || (pointer.state && pointer.state !== state)) return null;
    let heard = false;
    for (const el of findParts(root, pointer.sel)) {
      if (el.classList.contains("sr-only")) {
        heard = true;
        continue;
      }
      const rect = pointer.text ? textRect(el) : el.getBoundingClientRect();
      if (!rect) continue;
      if (rect.width > 1 && rect.height > 1) {
        const box = place(rect, pointer.y);
        // Keep the dot off the first and last letters.
        return pointer.text ? { ...box, x: box.x - 7, w: box.w + 14 } : box;
      }
    }
    return heard ? ("heard" as const) : null;
  });

  const frame = { x: outer.left - origin.left, y: outer.top - origin.top, w: outer.width, h: outer.height, at: 0 };
  return { boxes, frame };
}

/** Splits labels left/right, nearest edge first, then evens the columns out. */
function chooseSides(boxes: Layout["boxes"], frame: Box): Layout["side"] {
  const middle = frame.x + frame.w / 2;
  const side: Layout["side"] = boxes.map(() => "right");
  const lean = boxes.map((b) => (b && b !== "heard" ? (b.x + b.w / 2 - middle) / frame.w : 0));
  const shown = boxes.flatMap((b, i) => (b && b !== "heard" ? [i] : [])).sort((a, b) => (boxes[a] as Box).at - (boxes[b] as Box).at);
  const count = { left: 0, right: 0 };
  for (const i of shown) {
    const pick = Math.abs(lean[i]!) > 0.08 ? (lean[i]! < 0 ? "left" : "right") : count.left <= count.right ? "left" : "right";
    side[i] = pick;
    count[pick]++;
  }
  while (Math.abs(count.left - count.right) > 1) {
    const heavy = count.left > count.right ? "left" : "right";
    const light = heavy === "left" ? "right" : "left";
    const move = shown.filter((i) => side[i] === heavy).sort((a, b) => Math.abs(lean[a]!) - Math.abs(lean[b]!))[0]!;
    side[move] = light;
    count[heavy]--;
    count[light]++;
  }
  return side;
}

export function AnatomyDiagram({ name, title, parts }: { name: string; title: string; parts: Part[] }) {
  const visual = VISUALS[name];
  const base = visual?.base ?? "default";
  const pinned = visual?.pins;
  const [near, isNear] = useNear<HTMLDivElement>();
  const stage = React.useRef<HTMLDivElement>(null);
  const cards = React.useRef<(HTMLElement | null)[]>([]);
  const [state, setState] = React.useState(base);
  const [active, setActive] = React.useState<number | null>(null);
  const [layout, setLayout] = React.useState<Layout | null>(null);
  const [width, setWidth] = React.useState(0);

  const measure = React.useCallback(() => {
    const el = stage.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const found = locate(el, name, state);
    if (!found) return;
    const wide = !pinned && el.clientWidth >= WIDE;
    const side = chooseSides(found.boxes, found.frame);
    const top = found.boxes.map(() => 0);
    const pins: Layout["pins"] = found.boxes.map(() => ({ x: 0, y: 0, toX: 0, toY: 0 }));
    let height = found.frame.h;

    if (wide) {
      const columns = (["left", "right"] as const).map((s) => {
        const ids = found.boxes
          .flatMap((b, i) => (b && b !== "heard" && side[i] === s ? [i] : []))
          .sort((a, b) => (found.boxes[a] as Box).at - (found.boxes[b] as Box).at);
        const heights = ids.map((i) => cards.current[i]?.offsetHeight ?? 0);
        return { ids, heights, total: heights.reduce((sum, h) => sum + h + GAP, -GAP) };
      });
      height = Math.max(found.frame.h, ...columns.map((c) => c.total));
      for (const { ids, heights } of columns) {
        // Aim each label at its part, push down past the one above, then pull
        // the column back up if it ran off the bottom.
        let floor = 0;
        ids.forEach((id, k) => {
          const shift = (height - found.frame.h) / 2 - found.frame.y;
          top[id] = Math.max(floor, (found.boxes[id] as Box).at + shift - 11);
          floor = top[id]! + heights[k]! + GAP;
        });
        let ceiling = height;
        [...ids.keys()].reverse().forEach((k) => {
          const id = ids[k]!;
          top[id] = Math.max(0, Math.min(top[id]!, ceiling - heights[k]!));
          ceiling = top[id]! - GAP;
        });
      }
    }
    if (!wide) {
      const { frame, boxes } = found;
      const ids = boxes.flatMap((b, i) => (b && b !== "heard" ? [i] : []));
      if (pinned === "row") {
        // Containers are pinned at a corner so they don't hide behind a child.
        const at = (i: number) => {
          const box = boxes[i] as Box;
          const y = VISUALS[name]?.parts[i]?.y;
          return y === 0 ? box.x + 4 : y === 1 ? box.x + box.w - 4 : box.x + box.w / 2;
        };
        ids.sort((a, b) => at(a) - at(b));
        const xs = spread(ids.map(at), 11, el.clientWidth - 11);
        ids.forEach((id, k) => (pins[id] = { x: xs[k]!, y: frame.y - 20, toX: at(id), toY: (boxes[id] as Box).y }));
      } else {
        for (const s of ["left", "right"] as const) {
          const own = ids.filter((i) => side[i] === s).sort((a, b) => (boxes[a] as Box).at - (boxes[b] as Box).at);
          const ys = spread(own.map((i) => (boxes[i] as Box).at), frame.y + 11, Math.max(frame.y + frame.h - 11, frame.y + own.length * PIN));
          own.forEach((id, k) => {
            const box = boxes[id] as Box;
            const x = s === "left" ? frame.x - 18 : frame.x + frame.w + 18;
            pins[id] = { x, y: ys[k]!, toX: s === "left" ? box.x : box.x + box.w, toY: box.at };
          });
        }
      }
    }
    const next: Layout = { wide, pins, boxes: found.boxes, side, top, height, frame: found.frame };
    setLayout((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  }, [name, state, pinned]);

  // The specimen poses itself over a few hundred ms and may load images or an
  // iframe, so watch it instead of guessing when it has settled.
  React.useEffect(() => {
    if (!isNear || !stage.current) return;
    const el = stage.current;
    let queued = 0;
    const queue = () => {
      cancelAnimationFrame(queued);
      queued = requestAnimationFrame(measure);
    };
    const resize = new ResizeObserver(queue);
    const mutate = new MutationObserver(queue);
    resize.observe(el);
    const specimen = el.querySelector<HTMLElement>("[data-specimen]");
    const watch = { childList: true, subtree: true, attributes: true, characterData: true };
    if (specimen) {
      resize.observe(specimen);
      if (specimen instanceof HTMLIFrameElement) {
        const attach = () => {
          const body = specimen.contentDocument?.body;
          if (body) mutate.observe(body, watch);
          queue();
        };
        specimen.addEventListener("load", attach);
        attach();
      } else {
        mutate.observe(specimen, watch);
      }
    }
    el.addEventListener("load", queue, true);
    void document.fonts.ready.then(queue);
    queue();
    return () => {
      cancelAnimationFrame(queued);
      resize.disconnect();
      mutate.disconnect();
      el.removeEventListener("load", queue, true);
    };
  }, [isNear, measure, state]);

  // Labels move in and out of the columns, which changes the heights above.
  React.useLayoutEffect(measure, [measure, layout]);

  const wide = layout?.wide ?? (!pinned && width >= WIDE);
  const column = sideWidth(width);
  const room = wide ? width - 2 * column - 72 : pinned === "row" ? width : width - 2 * GUTTER;
  const natural = specimenWidth(name, state);
  const zoom = Math.min(Math.max(1, frameFor(name).zoom ?? 1), natural ? room / natural : Infinity);

  const visible = (i: number) => {
    const box = layout?.boxes[i];
    return box && box !== "heard" ? box : null;
  };
  const shown = parts.flatMap((_, i) => (visible(i) ? [i] : []));
  const rest = layout ? parts.flatMap((_, i) => (visible(i) ? [] : [i])) : [];

  const label = (i: number) => (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "grid size-[1.375rem] shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors",
          active === i ? "bg-[var(--note)] text-[var(--page)]" : "bg-foreground text-background"
        )}
      >
        {i + 1}
      </span>
      <span className="min-w-0">
        <span className="block font-medium leading-[1.375rem]">{parts[i]!.part}</span>
        <span className="mt-0.5 block text-pretty text-[0.8125rem] leading-snug text-muted-foreground">{parts[i]!.role}</span>
      </span>
    </>
  );

  return (
    <div ref={near} className="rounded-[1.75rem] bg-[var(--tile)] p-4 sm:p-6 lg:p-8">
      <p className="sr-only">
        Diagram of {title}. The numbered parts are listed below it.
      </p>
      {state !== base ? (
        <div className="mb-5 flex items-center justify-center gap-3 text-sm">
          <span className="text-muted-foreground">
            Showing <span className="font-medium text-foreground">{state}</span>
          </span>
          <button
            type="button"
            onClick={() => setState(base)}
            className="rounded-full bg-[var(--page)] px-3 py-1.5 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Back
          </button>
        </div>
      ) : null}

      <div ref={stage} className="relative min-h-40" style={wide && layout ? { height: layout.height } : undefined}>
        <div className={cn("flex justify-center", wide && "absolute inset-0 items-center")} style={wide ? { paddingInline: column + 36 } : pinned === "row" ? { paddingTop: GUTTER + 4 } : { paddingInline: GUTTER }}>
          {isNear && width ? <Specimen key={state} name={name} state={state} zoom={zoom} /> : null}
        </div>

        {layout ? (
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
            {shown.map((i) => {
              const box = visible(i)!;
              const left = layout.side[i] === "left";
              const on = active === i;
              const x = left ? box.x : box.x + box.w;
              const edge = left ? column + 8 : width - column - 8;
              const from = layout.top[i]! + 11;
              const pin = layout.pins[i]!;
              return (
                <g key={i} className="site-motion transition-opacity" opacity={active === null || on ? 1 : 0.25}>
                  {on ? (
                    <rect x={box.x - 3} y={box.y - 3} width={box.w + 6} height={box.h + 6} rx={7} fill="var(--note)" fillOpacity={0.12} stroke="var(--note)" strokeWidth={2} />
                  ) : null}
                  <polyline
                    points={
                      wide
                        ? `${edge},${from} ${edge + (left ? 12 : -12)},${from} ${x},${box.at}`
                        : `${pin.x},${pin.y} ${pin.toX},${pin.toY}`
                    }
                    fill="none"
                    stroke="var(--note)"
                    strokeWidth={on ? 2 : 1.25}
                    strokeLinejoin="round"
                  />
                  <circle cx={wide ? x : pin.toX} cy={wide ? box.at : pin.toY} r={on ? 5 : wide ? 4 : 3} fill="var(--note)" stroke="var(--tile)" strokeWidth={1.5} />
                  {wide ? null : (
                    <>
                      <circle cx={pin.x} cy={pin.y} r={11} fill="var(--note)" />
                      <text x={pin.x} y={pin.y} dy="0.36em" textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--page)">
                        {i + 1}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        ) : null}

        <ol className={cn("list-none p-0", wide ? "contents" : "mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2", !layout && "invisible")}>
          {shown.map((i) => (
            <li
              key={i}
              ref={(el) => void (cards.current[i] = el)}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              className={cn("flex cursor-default gap-2.5", wide && "absolute", wide && layout?.side[i] === "left" && "flex-row-reverse text-end")}
              style={wide && layout ? { width: column, top: layout.top[i], [layout.side[i]!]: 0 } : undefined}
            >
              {label(i)}
            </li>
          ))}
        </ol>
      </div>

      {rest.length ? (
        <ul className="mt-8 grid list-none gap-x-8 gap-y-5 border-t border-border p-0 pt-6 sm:grid-cols-2 xl:grid-cols-3">
          {rest.map((i) => {
            const target = visual?.parts[i]?.state;
            const heard = layout?.boxes[i] === "heard";
            return (
              <li key={i} className="flex gap-2.5">
                {label(i)}
                <span className="ms-auto shrink-0 text-xs">
                  {target && target !== state ? (
                    <button
                      type="button"
                      aria-label={`Show ${parts[i]!.part} in the diagram`}
                      onClick={() => setState(target)}
                      className="rounded-full bg-foreground px-3 py-1.5 font-medium text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Show
                    </button>
                  ) : (
                    <span className="block rounded-full bg-[var(--page)] px-2.5 py-1 text-muted-foreground">
                      {heard ? "Screen reader" : "Optional"}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
