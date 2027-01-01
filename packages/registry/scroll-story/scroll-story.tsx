"use client";

/**
 * scroll-story — one product told in steps: the photo stays, the words pass,
 * and the photo changes to match. Contract in ./context.json.
 */

import * as React from "react";
import type { Image } from "@/lib/commerce-types";
import { useIntensity } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface StoryStep {
  id: string;
  title: string;
  text: string;
  image: Image;
}

export interface ScrollStoryProps extends Omit<React.ComponentPropsWithoutRef<"section">, "title"> {
  title: string;
  steps: StoryStep[];
  loading?: boolean;
  /** `calm` fades; `bold` wipes the next photo over the last; `none` just swaps. */
  intensity?: Intensity;
  /** Shown after the last step, usually the buy button. */
  children?: React.ReactNode;
}

export function ScrollStory({ title, steps, loading = false, intensity: wanted, className, children, ...rest }: ScrollStoryProps) {
  const headingId = React.useId();
  const intensity = useIntensity(wanted);
  const stage = React.useRef<HTMLDivElement>(null);
  const list = React.useRef<HTMLOListElement>(null);
  const bar = React.useRef<HTMLSpanElement>(null);
  const [active, setActive] = React.useState(0);

  React.useEffect(() => {
    const photo = stage.current;
    const words = list.current;
    if (!photo || !words) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const view = photo.getBoundingClientRect();
      const rects = [...words.children].map((step) => step.getBoundingClientRect());
      const first = rects[0];
      const last = rects[rects.length - 1];
      if (!first || !last || !view.height) return;
      // Beside the words, read at the photo's middle; above them, just below it.
      const beside = first.left >= view.right - 1 || first.right <= view.left + 1;
      const line = beside ? view.top + view.height / 2 : view.bottom + Math.min(140, first.height / 2);
      let best = 0;
      rects.forEach((rect, i) => {
        if (rect.top <= line) best = i;
      });
      setActive(best);
      const done = (line - first.top) / (last.bottom - first.top);
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0, Math.min(1, done))})`;
    };
    const queue = () => {
      frame ||= requestAnimationFrame(measure);
    };
    queue();
    // Capture hears every scroll box, so it also works inside a panel.
    document.addEventListener("scroll", queue, { capture: true, passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("scroll", queue, { capture: true });
      window.removeEventListener("resize", queue);
    };
  }, [steps, loading]);

  if (loading) {
    return (
      <div aria-hidden="true" className={cn("space-y-4", className)}>
        <div className="h-7 w-1/2 animate-pulse rounded bg-muted" />
        <div className="aspect-[4/3] w-full animate-pulse rounded-3xl bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
      </div>
    );
  }
  if (steps.length === 0) return null;

  return (
    <section aria-labelledby={headingId} className={cn("@container min-w-0", className)} {...rest}>
      <h2 id={headingId} className="mb-5 text-balance text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <div className="grid gap-x-10 @xl:grid-cols-2">
        <div className="sticky top-0 z-10 self-start @xl:top-[max(1rem,calc(50%-13rem))]">
          <div ref={stage} className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-muted @xl:aspect-auto @xl:h-[26rem]">
            {steps.map((step, i) => (
              <img
                key={step.id}
                src={step.image.src}
                alt={step.image.alt}
                aria-hidden={i !== active || undefined}
                className={cn(
                  "absolute inset-0 size-full object-cover",
                  intensity === "calm" && "transition-[opacity,scale] duration-700 ease-out",
                  intensity === "calm" && (i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"),
                  intensity === "bold" && "transition-[clip-path,scale] duration-700 [transition-timing-function:cubic-bezier(0.7,0,0.2,1)]",
                  intensity === "bold" && (i <= active ? "scale-100 [clip-path:inset(0)]" : "scale-125 [clip-path:inset(100%_0_0_0)]"),
                  intensity === "none" && i !== active && "opacity-0"
                )}
              />
            ))}
            <span aria-hidden="true" className="absolute inset-x-5 bottom-5 h-1 overflow-hidden rounded-full bg-black/35">
              <span ref={bar} className="block h-full origin-left scale-x-0 rounded-full bg-white rtl:origin-right" />
            </span>
          </div>
        </div>
        <ol ref={list}>
          {steps.map((step, i) => (
            <li
              key={step.id}
              aria-current={i === active ? "step" : undefined}
              className="flex min-h-56 flex-col justify-center gap-2 py-6 @xl:min-h-[20rem]"
            >
              <h3 className={cn("text-xl font-semibold tracking-tight transition-colors duration-500", i !== active && "text-muted-foreground")}>{step.title}</h3>
              <p className="max-w-prose text-pretty leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
      {children ? <div className="pt-4">{children}</div> : null}
    </section>
  );
}
