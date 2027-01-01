"use client";

/**
 * brand-marquee — a slow strip of names that eases to a stop when you reach
 * for it. Contract in ./context.json.
 */

import * as React from "react";
import type { Image } from "@/lib/commerce-types";
import { Spring, useIntensity } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  pause: "Stop moving",
  play: "Start moving",
};

export interface MarqueeBrand {
  name: string;
  /** Without one the name is set as text. */
  logo?: Image;
  href?: string;
}

export interface BrandMarqueeProps extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  /** Names the strip: "Brands we carry". */
  label: string;
  brands: MarqueeBrand[];
  /** Pixels per second. */
  speed?: number;
  loading?: boolean;
  /** `bold` also speeds up with the page scroll; `none` shows a still list. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function BrandMarquee({
  label,
  brands,
  speed = 36,
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
  ...rest
}: BrandMarqueeProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const intensity = useIntensity(wanted);
  const box = React.useRef<HTMLDivElement>(null);
  const strip = React.useRef<HTMLDivElement>(null);
  const pace = React.useRef<Spring | null>(null);
  const at = React.useRef(0);
  const [stopped, setStopped] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const [copies, setCopies] = React.useState(2);
  const moves = intensity !== "none" && !loading && brands.length > 0;
  const running = moves && !stopped && !held;

  React.useEffect(() => {
    const view = box.current;
    const belt = strip.current;
    if (!moves || !view || !belt) return;
    const spring = (pace.current ??= new Spring(1, () => {}, 0.001));
    let frame = 0;
    let last = 0;
    let visible = true;
    let rush = 0;
    let scrolled = window.scrollY;
    const tick = (now: number) => {
      const time = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const one = belt.firstElementChild as HTMLElement | null;
      const width = one?.offsetWidth ?? 0;
      rush *= Math.exp(-4 * time);
      if (width) at.current = (at.current + speed * (spring.value + rush) * time + width) % width;
      belt.style.transform = `translate3d(${-at.current}px, 0, 0)`;
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      last = 0;
      frame ||= requestAnimationFrame(tick);
    };
    const onScroll = () => {
      rush = Math.max(-8, Math.min(8, rush + (window.scrollY - scrolled) * 0.06));
      scrolled = window.scrollY;
    };
    const fill = () => {
      const width = (belt.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
      if (width) setCopies(Math.min(12, Math.ceil(view.clientWidth / width) + 1));
    };
    fill();
    const size = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fill);
    size?.observe(view);
    // No work for a strip nobody can see.
    const seen =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry?.isIntersecting ?? true;
            if (visible) start();
          });
    seen?.observe(view);
    if (intensity === "bold") window.addEventListener("scroll", onScroll, { passive: true });
    start();
    return () => {
      cancelAnimationFrame(frame);
      size?.disconnect();
      seen?.disconnect();
      window.removeEventListener("scroll", onScroll);
      belt.style.transform = "";
    };
  }, [moves, speed, intensity, brands]);

  React.useEffect(() => {
    pace.current?.to(running ? 1 : 0, { stiffness: 30, damping: 11 });
  }, [running]);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("flex gap-10 overflow-hidden py-4", className)}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-6 w-24 shrink-0 animate-pulse rounded bg-muted" />
        ))}
      </div>
    );
  }
  if (brands.length === 0) return null;

  const list = (copy: number) => (
    <ul
      key={copy}
      // Only the first copy is real; the rest just fill the strip.
      aria-hidden={copy > 0 || undefined}
      className={cn("flex items-center gap-12 pe-12", moves ? "w-max shrink-0" : "flex-wrap justify-center gap-y-4 pe-0")}
    >
      {brands.map((brand) => {
        const face = brand.logo ? (
          <img src={brand.logo.src} alt={brand.logo.alt} className="h-7 w-auto max-w-none" />
        ) : (
          <span className="whitespace-nowrap text-lg font-semibold tracking-tight">{brand.name}</span>
        );
        return (
          <li key={brand.name}>
            {brand.href ? (
              <a
                href={brand.href}
                tabIndex={copy > 0 ? -1 : undefined}
                className="block rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {face}
              </a>
            ) : (
              <span className="block text-muted-foreground">{face}</span>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <section aria-label={label} className={cn("flex min-w-0 items-center gap-3", className)} {...rest}>
      <div
        ref={box}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => {
          setHeld(true);
          at.current = 0; // Bring the real links, the only focusable ones, into view.
        }}
        onBlur={() => setHeld(false)}
        className={cn(
          "min-w-0 flex-1 py-4",
          moves && "overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3rem,black_calc(100%-3rem),transparent)]"
        )}
      >
        <div ref={strip} dir={moves ? "ltr" : undefined} className={cn(moves && "flex w-max will-change-transform")}>
          {Array.from({ length: moves ? copies : 1 }, (_, copy) => list(copy))}
        </div>
      </div>
      {moves ? (
        <button
          type="button"
          aria-label={stopped ? labels.play : labels.pause}
          onClick={() => setStopped(!stopped)}
          className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
            <path d={stopped ? "M7 5l8 5-8 5z" : "M7.500 5v10M12.500 5v10"} />
          </svg>
        </button>
      ) : null}
    </section>
  );
}
