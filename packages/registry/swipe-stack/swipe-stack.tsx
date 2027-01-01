"use client";

/**
 * swipe-stack — go through products one at a time: throw right to save, left
 * to pass. Contract in ./context.json.
 */

import * as React from "react";
import type { Product } from "@/lib/commerce-types";
import { SPRING, Spring, useIntensity } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  pass: "Pass",
  save: "Save",
  undo: "Undo",
  empty: "That's all for now",
  again: "Start again",
  passed: (title: string) => `Passed ${title}.`,
  saved: (title: string) => `Saved ${title}.`,
  next: (title: string) => `Now showing ${title}.`,
};

export type SwipeChoice = "save" | "pass";

export interface SwipeStackProps extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  /** Names the stack: "Picked for you". */
  label: string;
  products: Product[];
  onChoose?: (product: Product, choice: SwipeChoice) => void;
  /** Called with the product whose choice was taken back. */
  onUndo?: (product: Product) => void;
  hrefBase?: string;
  locale?: string;
  loading?: boolean;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for still. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

/** Past this share of the card's width, letting go decides. */
const FAR = 0.36;

export function SwipeStack({
  label,
  products,
  onChoose,
  onUndo,
  hrefBase = "/products",
  locale,
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
  ...rest
}: SwipeStackProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const intensity = useIntensity(wanted);
  const [at, setAt] = React.useState(0);
  const [said, setSaid] = React.useState("");
  const stack = React.useRef<HTMLDivElement>(null);
  const spring = React.useRef<Spring | null>(null);
  const leaving = React.useRef<SwipeChoice | null>(null);
  const drag = React.useRef<{ id: number; x: number; from: number; last: number; time: number; speed: number; moved: boolean } | null>(null);
  const swiped = React.useRef(false);

  // Everything that moves is driven by one number: how far the top card is.
  const paint = React.useCallback(
    (x: number) => {
      const box = stack.current;
      const top = box?.querySelector<HTMLElement>('[data-depth="0"]');
      if (!box || !top) return;
      const share = x / (box.offsetWidth || 1);
      const bold = intensity === "bold";
      top.style.transform = `translateX(${x}px) translateY(${Math.abs(share) * (bold ? 30 : 12)}px) rotate(${share * (bold ? 22 : 12)}deg)`;
      box.style.setProperty("--save", String(Math.max(0, Math.min(1, share / FAR))));
      box.style.setProperty("--pass", String(Math.max(0, Math.min(1, -share / FAR))));
      // The cards behind move up as the top one goes.
      const rise = Math.min(1, Math.abs(share) / 0.9);
      box.querySelectorAll<HTMLElement>("[data-depth]").forEach((card) => {
        const depth = Number(card.dataset.depth);
        if (depth === 0) return;
        const d = depth - rise;
        card.style.transform = `translateY(${d * 20}px) scale(${1 - d * 0.05})`;
      });
    },
    [intensity]
  );

  const choose = React.useCallback(
    (choice: SwipeChoice) => {
      const product = products[at];
      if (!product) return;
      leaving.current = null;
      onChoose?.(product, choice);
      const next = products[at + 1];
      setSaid([choice === "save" ? labels.saved(product.title) : labels.passed(product.title), next ? labels.next(next.title) : labels.empty].join(" "));
      setAt(at + 1);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- labels is rebuilt every render
    [products, at, onChoose]
  );
  const finish = React.useRef(choose);
  React.useEffect(() => {
    finish.current = choose;
  }, [choose]);

  React.useEffect(() => {
    const made = new Spring(0, (x) => {
      paint(x);
      const width = stack.current?.offsetWidth || 1;
      if (leaving.current && Math.abs(x) > width * 1.15) {
        made.stop();
        finish.current(leaving.current);
      }
    });
    spring.current = made;
    return () => made.stop();
  }, [paint]);

  // A new top card starts from the middle.
  React.useLayoutEffect(() => {
    spring.current?.jump(0);
    paint(0);
  }, [at, paint, loading]);

  const send = (choice: SwipeChoice, speed = 0) => {
    if (leaving.current || !products[at]) return;
    if (intensity === "none" || !spring.current) return choose(choice);
    leaving.current = choice;
    const way = choice === "save" ? 1 : -1;
    const width = stack.current?.offsetWidth || 300;
    spring.current.to(way * width * 1.6, { stiffness: 90, damping: 17 }, speed || way * width * 1.5);
  };

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("mx-auto w-full max-w-72 space-y-6", className)}>
        <div className="aspect-[3/4] w-full animate-pulse rounded-3xl bg-muted" />
        <div className="flex justify-center gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="size-12 animate-pulse rounded-full bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  const done = at >= products.length;
  const round =
    "grid place-items-center rounded-full bg-muted transition-transform hover:bg-muted/70 motion-safe:active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-disabled:opacity-40";
  const icon = (path: string, filled = false) => (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );

  return (
    <section aria-label={label} className={cn("mx-auto w-full max-w-72 space-y-12", className)} {...rest}>
      <div
        ref={stack}
        dir="ltr"
        className="relative aspect-[3/4] w-full"
        onPointerDown={(event) => {
          if (done || leaving.current || event.button !== 0 || !spring.current) return;
          spring.current.stop();
          swiped.current = false;
          drag.current = { id: event.pointerId, x: event.clientX, from: spring.current.value, last: event.clientX, time: event.timeStamp, speed: 0, moved: false };
        }}
        onPointerMove={(event) => {
          const held = drag.current;
          if (!held || held.id !== event.pointerId) return;
          if (!held.moved) {
            if (Math.abs(event.clientX - held.x) < 5) return;
            held.moved = true;
            swiped.current = true;
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }
          held.speed = held.speed * 0.6 + ((event.clientX - held.last) / Math.max(1, event.timeStamp - held.time)) * 400;
          held.last = event.clientX;
          held.time = event.timeStamp;
          const x = held.from + event.clientX - held.x;
          spring.current?.jump(x);
        }}
        onPointerUp={(event) => {
          const held = drag.current;
          drag.current = null;
          if (!held || !spring.current) return;
          const width = event.currentTarget.offsetWidth || 1;
          const x = spring.current.value;
          // Where it would land if it kept gliding, so a quick flick counts too.
          // Held still before letting go means no throw, and a twitch is not a flick.
          const speed = event.timeStamp - held.time > 80 ? 0 : Math.max(-2500, Math.min(2500, held.speed));
          const landing = x + speed * 0.18;
          const meant = held.moved && Math.abs(x) > 24 && landing * x > 0;
          if (meant && Math.abs(landing) > width * FAR) send(landing > 0 ? "save" : "pass", speed * landing > 0 ? speed : undefined);
          else spring.current.to(0, intensity === "bold" ? SPRING.bold : { stiffness: 260, damping: 22 }, speed);
        }}
        onPointerCancel={() => {
          drag.current = null;
          spring.current?.to(0);
        }}
        // Letting go of a drag is not a tap on the link underneath.
        onClickCapture={(event) => {
          if (!swiped.current) return;
          swiped.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        {done ? (
          <div className="flex size-full flex-col items-center justify-center gap-4 rounded-3xl bg-muted p-6 text-center">
            <p className="text-lg font-semibold tracking-tight">{labels.empty}</p>
            {products[0] ? (
            <button
              type="button"
              onClick={() => {
                setAt(0);
                setSaid(labels.next(products[0]!.title));
              }}
              className="min-h-10 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted"
            >
              {labels.again}
            </button>
            ) : null}
          </div>
        ) : null}
        {products
          .slice(at, at + 3)
          .map((product, depth) => {
            const image = product.featuredImage ?? product.images[0];
            return (
              <article
                key={product.id}
                data-depth={depth}
                inert={depth > 0}
                className={cn(
                  "absolute inset-0 touch-pan-y select-none overflow-hidden rounded-3xl bg-neutral-900 text-white will-change-transform",
                  depth === 0 && "cursor-grab active:cursor-grabbing"
                )}
                style={{ zIndex: 3 - depth, transform: `translateY(${depth * 20}px) scale(${1 - depth * 0.05})` }}
              >
                {image ? <img src={image.src} alt={image.alt} draggable={false} className="size-full object-cover" /> : null}
                <div className="absolute inset-x-0 bottom-0 space-y-0.5 bg-gradient-to-t from-black/85 via-black/60 to-transparent p-5 pt-16">
                  <h3 className="text-lg font-semibold leading-snug">
                    <a href={`${hrefBase}/${product.handle}`} draggable={false} className="line-clamp-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                      {product.title}
                    </a>
                  </h3>
                  <p className="text-sm">
                    <Price value={product.priceRange.min} locale={locale} />
                  </p>
                </div>
                {depth === 0 ? (
                  <>
                    <span aria-hidden="true" className="absolute left-4 top-4 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-black" style={{ opacity: "var(--save, 0)" }}>
                      {labels.save}
                    </span>
                    <span aria-hidden="true" className="absolute right-4 top-4 rounded-full bg-black px-3.5 py-1.5 text-sm font-semibold text-white" style={{ opacity: "var(--pass, 0)" }}>
                      {labels.pass}
                    </span>
                  </>
                ) : null}
              </article>
            );
          })}
      </div>
      {/* Same order as the swipe: left passes, right saves. */}
      <div dir="ltr" className="flex items-center justify-center gap-4">
        <button type="button" aria-label={labels.pass} aria-disabled={done || undefined} onClick={() => send("pass")} className={cn(round, "size-13")}>
          {icon("M6 6l12 12M18 6 6 18")}
        </button>
        <button
          type="button"
          aria-label={labels.undo}
          aria-disabled={at === 0 || undefined}
          onClick={() => {
            const back = products[at - 1];
            if (!back || leaving.current) return;
            onUndo?.(back);
            setAt(at - 1);
            setSaid(labels.next(back.title));
          }}
          className={cn(round, "size-10")}
        >
          {icon("M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3")}
        </button>
        <button type="button" aria-label={labels.save} aria-disabled={done || undefined} onClick={() => send("save")} className={cn(round, "size-13 bg-primary text-primary-foreground hover:bg-primary/90")}>
          {icon("M12 20.500 4.700 13.200a5 5 0 0 1 7.100-7.100l.2.2.2-.2a5 5 0 0 1 7.100 7.100Z", true)}
        </button>
      </div>
      <p role="status" className="sr-only">
        {said}
      </p>
    </section>
  );
}
