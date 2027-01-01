"use client";

/**
 * The physics behind shopcn's motion components: springs that can be
 * interrupted at any moment, short particle bursts, and a snapping scroll
 * track. No dependencies. Everything stops by itself when it comes to rest,
 * and nothing runs for people who ask their system for less motion.
 */

import * as React from "react";

/** `calm` is the default everywhere. `bold` moves further and bounces more. */
export type Intensity = "none" | "calm" | "bold";

export interface SpringConfig {
  stiffness: number;
  damping: number;
}

export const SPRING: Record<"calm" | "bold", SpringConfig> = {
  calm: { stiffness: 260, damping: 27 },
  bold: { stiffness: 300, damping: 15 },
};

const REDUCED = "(prefers-reduced-motion: reduce)";
const canMatch = () => typeof window !== "undefined" && typeof window.matchMedia === "function";

function onReducedChange(notify: () => void) {
  if (!canMatch()) return () => {};
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

const StoreIntensity = React.createContext<Intensity>("calm");

/** Optional. Wrap the store in it to set one strength for every component. */
export const IntensityProvider = StoreIntensity.Provider;

/**
 * The intensity to really use: the component's own prop, else the store-wide
 * one, else `calm`. Always `none` when the system asks for less motion.
 */
export function useIntensity(own?: Intensity): Intensity {
  const store = React.useContext(StoreIntensity);
  const reduced = React.useSyncExternalStore(
    onReducedChange,
    () => canMatch() && window.matchMedia(REDUCED).matches,
    () => false
  );
  return reduced ? "none" : (own ?? store);
}

/**
 * One number on a spring. Changing the target mid-flight keeps the speed it
 * already has, which is what makes the motion feel physical.
 */
export class Spring {
  value: number;
  velocity = 0;
  private target: number;
  private config: SpringConfig = SPRING.calm;
  private frame = 0;
  private last = 0;

  constructor(
    value: number,
    private onChange: (value: number, velocity: number) => void,
    /** How close counts as arrived: about 0.1 for pixels, 0.001 for 0 to 1. */
    private precision = 0.1
  ) {
    this.value = value;
    this.target = value;
  }

  to(target: number, config: SpringConfig = SPRING.calm, kick = 0) {
    this.target = target;
    this.config = config;
    this.velocity += kick;
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  jump(value: number) {
    this.stop();
    this.value = value;
    this.target = value;
    this.velocity = 0;
    this.onChange(value, 0);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private tick = (now: number) => {
    // Small fixed steps keep a stiff spring stable on slow screens.
    let time = Math.min(0.064, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    while (time > 0) {
      const step = Math.min(time, 1 / 240);
      const force = (this.target - this.value) * this.config.stiffness - this.velocity * this.config.damping;
      this.velocity += force * step;
      this.value += this.velocity * step;
      time -= step;
    }
    if (Math.abs(this.target - this.value) < this.precision && Math.abs(this.velocity) < this.precision * 10) {
      this.frame = 0;
      this.value = this.target;
      this.velocity = 0;
    } else {
      this.frame = requestAnimationFrame(this.tick);
    }
    this.onChange(this.value, this.velocity);
  };
}

/** Reads theme variables as colors a canvas can use. */
export function themeColors(element: Element, names: string[]): string[] {
  const style = getComputedStyle(element);
  return names.map((name) => style.getPropertyValue(`--${name}`).trim() || style.color);
}

export interface BurstOptions {
  colors: string[];
  count?: number;
  /** Starting speed in px per second. */
  speed?: number;
  /** Direction in radians, and how far either side of it. Default: all around. */
  angle?: number;
  spread?: number;
  gravity?: number;
  /** Seconds the longest-lived particle stays. */
  life?: number;
  size?: number;
  shape?: "dot" | "paper";
  /** Where it starts, 0 to 1 across the element. Give a size to fill an area. */
  from?: { x: number; y: number; width?: number; height?: number };
}

/**
 * One burst of particles from an element, drawn over the page so it never
 * changes the layout or takes a click. Returns a function that ends it early.
 */
export function burst(element: HTMLElement, options: BurstOptions): () => void {
  const {
    colors,
    count = 18,
    speed = 190,
    angle = 0,
    spread = Math.PI,
    gravity = 420,
    life = 0.8,
    size = 5,
    shape = "dot",
    from = { x: 0.5, y: 0.5 },
  } = options;
  const canvas = document.createElement("canvas");
  let pen: CanvasRenderingContext2D | null = null;
  try {
    pen = canvas.getContext("2d");
  } catch {
    /* no canvas here: the component still works, just without sparks */
  }
  if (!pen || colors.length === 0) return () => {};
  const draw = pen;

  const start = element.getBoundingClientRect();
  const reach = Math.min(420, speed * life * 0.8 + 40);
  const width = start.width + reach * 2;
  const height = start.height + reach * 2;
  const density = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = width * density;
  canvas.height = height * density;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = `position:fixed;z-index:60;pointer-events:none;width:${width}px;height:${height}px;left:0;top:0`;
  document.body.append(canvas);

  const bits = Array.from({ length: count }, (_, i) => {
    const way = angle + (Math.random() * 2 - 1) * spread;
    const pace = speed * (0.35 + Math.random() * 0.65);
    return {
      x: reach + start.width * (from.x + (Math.random() - 0.5) * (from.width ?? 0)),
      y: reach + start.height * (from.y + (Math.random() - 0.5) * (from.height ?? 0)),
      vx: Math.cos(way) * pace,
      vy: Math.sin(way) * pace,
      life: life * (0.55 + Math.random() * 0.45),
      size: size * (0.5 + Math.random() * 0.7),
      turn: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 14,
      color: colors[i % colors.length]!,
    };
  });

  let frame = 0;
  let last = performance.now();
  let age = 0;
  const end = () => {
    cancelAnimationFrame(frame);
    canvas.remove();
  };
  const tick = (now: number) => {
    const time = Math.min(0.04, (now - last) / 1000);
    last = now;
    age += time;
    if (age >= life || !element.isConnected) return end();
    // Stay with the element while the page scrolls.
    const at = element.getBoundingClientRect();
    canvas.style.transform = `translate(${at.left - reach}px, ${at.top - reach}px)`;
    draw.setTransform(density, 0, 0, density, 0, 0);
    draw.clearRect(0, 0, width, height);
    const drag = Math.exp(-2.6 * time);
    for (const bit of bits) {
      const left = 1 - age / bit.life;
      if (left <= 0) continue;
      bit.vx *= drag;
      bit.vy = bit.vy * drag + gravity * time;
      bit.x += bit.vx * time;
      bit.y += bit.vy * time;
      bit.turn += bit.spin * time;
      draw.globalAlpha = Math.min(1, left * 2);
      draw.fillStyle = bit.color;
      if (shape === "paper") {
        draw.save();
        draw.translate(bit.x, bit.y);
        draw.rotate(bit.turn);
        // Turning paper looks thinner edge-on.
        draw.fillRect(-bit.size / 2, -bit.size, bit.size, bit.size * 2 * Math.abs(Math.cos(bit.turn * 1.7)));
        draw.restore();
      } else {
        draw.beginPath();
        draw.arc(bit.x, bit.y, (bit.size / 2) * Math.sqrt(left), 0, Math.PI * 2);
        draw.fill();
      }
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return end;
}

/**
 * A highlight that flows to the active item like a drop: the front edge runs
 * ahead, the back edge catches up, and it thins while it is stretched.
 * The active item is the one with `data-active="true"`.
 */
export function useLiquidIndicator(
  list: React.RefObject<HTMLElement | null>,
  drop: React.RefObject<HTMLElement | null>,
  active: string | null,
  intensity: Intensity
) {
  const springs = React.useRef<{ left: Spring; right: Spring } | null>(null);

  React.useEffect(() => {
    const el = drop.current;
    if (!el) return;
    let left = 0;
    let right = 0;
    let rest = 0;
    const paint = () => {
      const width = Math.max(0, right - left);
      const stretch = rest > 0 ? Math.max(0, width / rest - 1) : 0;
      el.style.width = `${width}px`;
      el.style.transform = `translateX(${left}px) scaleY(${1 - Math.min(0.22, stretch * 0.16)})`;
    };
    const made = {
      left: new Spring(0, (value) => {
        left = value;
        paint();
      }),
      right: new Spring(0, (value) => {
        right = value;
        rest = Number(el.dataset.rest) || 0;
        paint();
      }),
    };
    springs.current = made;
    return () => {
      made.left.stop();
      made.right.stop();
      springs.current = null;
    };
  }, [drop]);

  React.useEffect(() => {
    const box = list.current;
    const el = drop.current;
    if (!box || !el) return;
    let placed = el.dataset.placed === "true";
    const place = (glide: boolean) => {
      const item = box.querySelector<HTMLElement>('[data-active="true"]');
      const both = springs.current;
      if (!both) return;
      el.style.opacity = item ? "1" : "0";
      if (!item) {
        placed = false;
        el.dataset.placed = "false";
        return;
      }
      const from = item.offsetLeft;
      const to = from + item.offsetWidth;
      el.dataset.rest = String(item.offsetWidth);
      if (!glide || !placed || intensity === "none") {
        both.left.jump(from);
        both.right.jump(to);
      } else {
        const fast = { stiffness: 420, damping: intensity === "bold" ? 24 : 36 };
        const slow = { stiffness: intensity === "bold" ? 130 : 210, damping: intensity === "bold" ? 15 : 26 };
        const forward = from > both.left.value;
        both.left.to(from, forward ? slow : fast);
        both.right.to(to, forward ? fast : slow);
      }
      placed = true;
      el.dataset.placed = "true";
    };
    place(true);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => place(false));
    // The first report arrives at once and would cut the glide short.
    const timer = setTimeout(() => observer?.observe(box), 700);
    return () => {
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, [list, drop, active, intensity]);
}

/**
 * Tracks which item of a snapping scroll list is in the middle. The browser
 * does the scrolling, so touch, trackpad and keyboard all feel native; mouse
 * users can also grab and throw it.
 */
export function useSnapTrack(
  track: React.RefObject<HTMLElement | null>,
  {
    axis = "x",
    count,
    start = 0,
    intensity = "calm",
    onFrame,
  }: {
    axis?: "x" | "y";
    count: number;
    /** The item in the middle when it first appears. */
    start?: number;
    intensity?: Intensity;
    /** Each item's distance from the middle, in item sizes. 0 is centered. */
    onFrame?: (item: HTMLElement, distance: number, index: number) => void;
  }
) {
  const [index, setIndex] = React.useState(start);
  const begun = React.useRef(false);
  const paint = React.useRef(onFrame);
  React.useEffect(() => {
    paint.current = onFrame;
  });

  const offset = React.useCallback(
    (item: Element, box: Element) => {
      const a = item.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      return axis === "x"
        ? { gap: a.left + a.width / 2 - b.left - b.width / 2, size: a.width }
        : { gap: a.top + a.height / 2 - b.top - b.height / 2, size: a.height };
    },
    [axis]
  );

  const go = React.useCallback(
    (to: number) => {
      const box = track.current;
      const item = box?.children[Math.max(0, Math.min(count - 1, to))];
      if (!box || !item) return;
      // Under CSS zoom, measured and scrolled pixels differ.
      const scale = box.getBoundingClientRect().width / (box.offsetWidth || 1) || 1;
      const by = offset(item, box).gap / scale;
      const behavior: ScrollBehavior = intensity === "none" ? "auto" : "smooth";
      box.scrollBy?.(axis === "x" ? { left: by, behavior } : { top: by, behavior });
    },
    [track, count, axis, intensity, offset]
  );

  React.useEffect(() => {
    const box = track.current;
    if (!box) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      let best = 0;
      let nearest = Infinity;
      [...box.children].forEach((item, i) => {
        const { gap, size } = offset(item, box);
        const distance = size ? gap / size : i;
        paint.current?.(item as HTMLElement, distance, i);
        if (Math.abs(distance) < nearest - 0.01) {
          nearest = Math.abs(distance);
          best = i;
        }
      });
      setIndex(best);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(measure);
    };
    const first = box.children[start];
    if (!begun.current && first) {
      begun.current = true;
      if (start > 0) {
        // Before the first paint of the cards, so nobody sees it travel.
        const scale = box.getBoundingClientRect().width / (box.offsetWidth || 1) || 1;
        const by = offset(first, box).gap / scale;
        if (axis === "x") box.scrollLeft += by;
        else box.scrollTop += by;
      }
    }
    queue();
    box.addEventListener("scroll", queue, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(queue);
    observer?.observe(box);

    // Grab and throw, for a mouse only: touch already scrolls natively.
    let hold: { at: number; start: number; speed: number; time: number; moved: boolean } | null = null;
    let swallow = false;
    const point = (e: PointerEvent) => (axis === "x" ? e.clientX : e.clientY);
    const down = (e: PointerEvent) => {
      swallow = false;
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      hold = { at: point(e), start: point(e), speed: 0, time: e.timeStamp, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!hold) return;
      const at = point(e);
      if (!hold.moved && Math.abs(at - hold.start) < 5) return;
      hold.moved = true;
      box.style.scrollSnapType = "none";
      box.style.cursor = "grabbing";
      const by = hold.at - at;
      if (axis === "x") box.scrollLeft += by;
      else box.scrollTop += by;
      hold.speed = hold.speed * 0.6 + (by / Math.max(1, e.timeStamp - hold.time)) * 0.4;
      hold.at = at;
      hold.time = e.timeStamp;
    };
    const up = (e: PointerEvent) => {
      const held = hold;
      hold = null;
      if (!held?.moved) return;
      swallow = true;
      box.style.cursor = "";
      // Where the throw would end, then settle on the item nearest to that.
      const glide = e.timeStamp - held.time > 80 ? 0 : held.speed * 220;
      let best = 0;
      let nearest = Infinity;
      [...box.children].forEach((item, i) => {
        const gap = Math.abs(offset(item, box).gap - glide);
        if (gap < nearest) {
          nearest = gap;
          best = i;
        }
      });
      go(best);
      setTimeout(() => (box.style.scrollSnapType = ""), 450);
    };
    const click = (e: MouseEvent) => {
      if (!swallow) return;
      swallow = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const noGhost = (e: Event) => e.preventDefault();
    box.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    box.addEventListener("click", click, true);
    box.addEventListener("dragstart", noGhost);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      box.removeEventListener("scroll", queue);
      box.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      box.removeEventListener("click", click, true);
      box.removeEventListener("dragstart", noGhost);
    };
  }, [track, axis, count, start, offset, go]);

  return { index: Math.min(index, Math.max(0, count - 1)), go };
}

/**
 * Draws a photo as a few hundred small pieces that gather into it (`in`) or
 * drift off it (`out`). Pieces are copied straight from the image, so photos
 * from another domain work too. Calls `done` once, also when drawing fails.
 */
export function playPieces(
  image: HTMLImageElement,
  mode: "in" | "out",
  intensity: "calm" | "bold",
  done: () => void
): () => void {
  const host = image.parentElement;
  const width = image.offsetWidth;
  const height = image.offsetHeight;
  const canvas = document.createElement("canvas");
  let pen: CanvasRenderingContext2D | null = null;
  try {
    pen = canvas.getContext("2d");
  } catch {
    /* no canvas here: go straight to the end */
  }
  if (!pen || !host || !width || !height || !image.naturalWidth) {
    done();
    return () => {};
  }
  const draw = pen;
  const bold = intensity === "bold";
  const room = bold ? 72 : 32;
  const density = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = (width + room * 2) * density;
  canvas.height = (height + room * 2) * density;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = `position:absolute;left:${image.offsetLeft - room}px;top:${image.offsetTop - room}px;width:${width + room * 2}px;height:${height + room * 2}px;max-width:none;pointer-events:none;z-index:1`;
  host.append(canvas);

  // Same crop as object-fit: cover.
  const fit = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const cropX = (image.naturalWidth - width / fit) / 2;
  const cropY = (image.naturalHeight - height / fit) / 2;
  const corner = Math.min(parseFloat(getComputedStyle(image).borderTopLeftRadius) || 0, width / 2, height / 2);
  const cell = Math.max(6, width / 34);
  const columns = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const pieces: { x: number; y: number; w: number; h: number; dx: number; dy: number; wait: number }[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = column * cell;
      const y = row * cell;
      const w = Math.min(cell, width - x);
      const h = Math.min(cell, height - y);
      // Gathers from the middle outward; leaves like dust in a light wind.
      const wait =
        mode === "in"
          ? Math.hypot(x / width - 0.5, y / height - 0.5) * 0.75 + Math.random() * 0.25
          : (x / width) * 0.55 + (1 - y / height) * 0.2 + Math.random() * 0.25;
      const way = mode === "in" ? Math.random() * Math.PI * 2 : -Math.PI / 4 + (Math.random() - 0.5) * 1.4;
      const far = room * (0.35 + Math.random() * 0.65);
      pieces.push({ x, y, w, h, dx: Math.cos(way) * far, dy: Math.sin(way) * far, wait: Math.min(1, wait) });
    }
  }

  const total = bold ? 1.5 : 1;
  const flight = 0.55;
  const started = performance.now();
  let frame = 0;
  let over = false;
  const end = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(frame);
    clearTimeout(limit);
    canvas.remove();
    done();
  };
  // A hidden tab draws no frames; never leave the photo missing because of it.
  const limit = setTimeout(end, total * 1000 + 400);
  const tick = (now: number) => {
    const progress = (now - started) / 1000 / total;
    if (progress >= 1) return end();
    draw.setTransform(density, 0, 0, density, room * density, room * density);
    draw.clearRect(-room, -room, width + room * 2, height + room * 2);
    // Resting pieces first, cut to the photo's rounded shape; then the flying ones.
    for (const flying of [false, true]) {
      draw.save();
      if (!flying) {
        draw.beginPath();
        if (draw.roundRect) draw.roundRect(0, 0, width, height, corner);
        else draw.rect(0, 0, width, height);
        draw.clip();
      }
      paint(progress, flying);
      draw.restore();
    }
    frame = requestAnimationFrame(tick);
  };
  const paint = (progress: number, flying: boolean) => {
    for (const piece of pieces) {
      const t = Math.min(1, Math.max(0, (progress - piece.wait * (1 - flight)) / flight));
      // Fast start, soft landing; leaving is the same thing backwards.
      const away = mode === "in" ? (1 - t) ** 3 : t * t;
      if (away >= 1 || away > 0.03 !== flying) continue;
      const size = 1 - away * 0.75;
      const w = piece.w * size;
      const h = piece.h * size;
      draw.globalAlpha = Math.min(1, (1 - away) * 1.4);
      draw.drawImage(
        image,
        cropX + piece.x / fit,
        cropY + piece.y / fit,
        piece.w / fit,
        piece.h / fit,
        piece.x + (piece.w - w) / 2 + piece.dx * away,
        piece.y + (piece.h - h) / 2 + piece.dy * away,
        // Overlap a hair so landed pieces show no seams.
        w + 0.5,
        h + 0.5
      );
    }
  };
  frame = requestAnimationFrame(tick);
  return end;
}
