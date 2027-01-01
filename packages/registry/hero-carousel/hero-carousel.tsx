"use client";

/**
 * hero-carousel — full-width campaign slides whose photos move slower than
 * the words. Contract in ./context.json.
 */

import * as React from "react";
import type { Image } from "@/lib/commerce-types";
import { useIntensity, useSnapTrack } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  previous: "Previous slide",
  next: "Next slide",
  play: "Start automatic slides",
  pause: "Stop automatic slides",
  slide: (at: number, total: number) => `${at} of ${total}`,
  goTo: (at: number, title: string) => `Slide ${at}: ${title}`,
};

export interface HeroSlide {
  id: string;
  image: Image;
  eyebrow?: string;
  title: string;
  text?: string;
  cta: string;
  href: string;
}

export interface HeroCarouselProps extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  /** Names the carousel: "Featured collections". */
  label: string;
  slides: HeroSlide[];
  /** Turns on automatic slides with this pause. Off by default, and always off on touch. */
  autoPlayMs?: number;
  loading?: boolean;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for still. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function HeroCarousel({
  label,
  slides,
  autoPlayMs,
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
  ...rest
}: HeroCarouselProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const intensity = useIntensity(wanted);
  const track = React.useRef<HTMLDivElement>(null);
  const [stopped, setStopped] = React.useState(false);
  const [held, setHeld] = React.useState(false);

  const { index, go } = useSnapTrack(track, {
    count: loading ? 0 : slides.length,
    intensity,
    onFrame: (item, distance) => {
      const photo = item.querySelector<HTMLElement>("[data-photo]");
      const words = item.querySelector<HTMLElement>("[data-words]");
      const d = Math.max(-1, Math.min(1, distance));
      const still = intensity === "none";
      const depth = intensity === "bold" ? 34 : 16;
      if (photo) photo.style.transform = still ? "" : `translateX(${-d * depth}%) scale(${intensity === "bold" ? 1 + Math.abs(d) * 0.12 : 1})`;
      if (words) words.style.opacity = still ? "" : String(Math.max(0, 1 - Math.abs(d) * 1.6));
    },
  });

  const offered = Boolean(autoPlayMs) && slides.length > 1 && intensity !== "none";
  const playing = offered && !stopped;
  React.useEffect(() => {
    if (!playing || held || !autoPlayMs) return;
    if (window.matchMedia?.("(pointer: coarse)").matches) return;
    const timer = setTimeout(() => go(index === slides.length - 1 ? 0 : index + 1), Math.max(4000, autoPlayMs));
    return () => clearTimeout(timer);
  }, [playing, held, autoPlayMs, index, slides.length, go]);

  const frame = "relative h-[26rem] w-full min-w-0 overflow-hidden rounded-3xl";
  if (loading) return <div aria-hidden="true" className={cn(frame, "animate-pulse bg-muted", className)} />;
  if (slides.length === 0) return null;

  const pick = (to: number) => {
    setStopped(true); // Someone took the wheel: don't grab it back.
    go(to);
  };
  const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";
  const round = cn("grid size-10 place-items-center rounded-full bg-black/45 backdrop-blur-sm hover:bg-black/65 aria-disabled:opacity-40", ring);
  const icon = (path: string, flip = true) => (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={cn("size-4", flip && "rtl:-scale-x-100")} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      onPointerDown={() => setStopped(true)}
      className={cn(frame, "text-white", className)}
      {...rest}
    >
      <div
        ref={track}
        className="flex size-full cursor-grab select-none snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={labels.slide(i + 1, slides.length)}
            className="relative h-full w-full shrink-0 snap-center overflow-hidden bg-neutral-900"
          >
            <div data-photo className="absolute inset-0">
              <img src={slide.image.src} alt={slide.image.alt} className="size-full object-cover" />
            </div>
            {/* Keeps white text readable on any photo. */}
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
            <div data-words className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-2 p-6 pb-20 sm:p-10 sm:pb-20">
              {slide.eyebrow ? <p className="text-sm font-medium text-white/85">{slide.eyebrow}</p> : null}
              <h2 className="max-w-lg text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{slide.title}</h2>
              {slide.text ? <p className="max-w-md text-pretty text-sm text-white/85">{slide.text}</p> : null}
              <a
                href={slide.href}
                className={cn("mt-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90 focus-visible:ring-offset-2 focus-visible:ring-offset-black", ring)}
              >
                {slide.cta}
              </a>
            </div>
          </div>
        ))}
      </div>

      {slides.length > 1 ? (
        <div className="absolute inset-x-6 bottom-5 flex items-center justify-between gap-4 sm:inset-x-10">
          <div className="flex items-center">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                aria-label={labels.goTo(i + 1, slide.title)}
                aria-current={i === index || undefined}
                onClick={() => pick(i)}
                className={cn("group grid h-8 place-items-center rounded-full px-1", ring)}
              >
                <span className={cn("h-1.5 rounded-full bg-white transition-[width,opacity] duration-500 [transition-timing-function:cubic-bezier(0.3,1.4,0.5,1)] motion-reduce:transition-none", i === index ? "w-7" : "w-1.5 opacity-50 group-hover:opacity-100")} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {offered ? (
              <button type="button" aria-label={playing ? labels.pause : labels.play} onClick={() => setStopped(playing)} onPointerDown={(event) => event.stopPropagation()} className={round}>
                {icon(playing ? "M7 5v10M13 5v10" : "M7 5l8 5-8 5z", false)}
              </button>
            ) : null}
            <button type="button" aria-label={labels.previous} aria-disabled={index === 0 || undefined} onClick={() => pick(index - 1)} className={round}>
              {icon("m12 5-5 5 5 5")}
            </button>
            <button type="button" aria-label={labels.next} aria-disabled={index === slides.length - 1 || undefined} onClick={() => pick(index + 1)} className={round}>
              {icon("m8 5 5 5-5 5")}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
