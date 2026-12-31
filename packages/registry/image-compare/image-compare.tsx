"use client";

/**
 * image-compare — drag between two photos of the same thing. Contract in
 * ./context.json. A native range input covers the picture, so mouse, touch and
 * keyboard all work without custom gesture code.
 */

import * as React from "react";
import type { Image } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  before: "Before",
  after: "After",
  slider: "Compare the two photos",
  value: (percent: number, before: string) => `${percent}% ${before.toLowerCase()}`,
};

export interface ImageCompareProps extends Omit<React.ComponentPropsWithoutRef<"div">, "onChange"> {
  /** Shown on the left. Shoot both from the same angle at the same size. */
  before: Image;
  after: Image;
  /** Where the divider starts, 0 to 100. */
  defaultPosition?: number;
  onPositionChange?: (position: number) => void;
  /** CSS aspect-ratio; reserves space before the photos load. */
  imageAspect?: string;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function ImageCompare({
  before,
  after,
  defaultPosition = 50,
  onPositionChange,
  imageAspect = "4 / 3",
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: ImageCompareProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const [position, setPosition] = React.useState(defaultPosition);

  if (loading) {
    return (
      <div
        aria-hidden="true"
        className={cn("w-full animate-pulse rounded-lg bg-muted", className)}
        style={{ aspectRatio: imageAspect }}
      />
    );
  }

  const chip =
    "pointer-events-none absolute top-3 rounded-md bg-background/90 px-2 py-0.5 text-xs font-medium text-foreground transition-opacity motion-reduce:transition-none";

  return (
    <div
      // Left and right are places in the photo, not reading order, so RTL pages
      // keep the same picture.
      dir="ltr"
      className={cn("relative w-full touch-pan-y select-none overflow-hidden rounded-lg bg-muted", className)}
      style={{ aspectRatio: imageAspect }}
      {...rest}
    >
      <img src={after.src} alt={after.alt} draggable={false} className="absolute inset-0 size-full object-cover" />
      <img
        src={before.src}
        alt={before.alt}
        draggable={false}
        className="absolute inset-0 size-full object-cover"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />
      <span aria-hidden="true" className={cn(chip, "left-3", position < 22 && "opacity-0")}>
        {labels.before}
      </span>
      <span aria-hidden="true" className={cn(chip, "right-3", position > 78 && "opacity-0")}>
        {labels.after}
      </span>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        aria-label={labels.slider}
        aria-valuetext={labels.value(position, labels.before)}
        onChange={(event) => {
          const next = Number(event.target.value);
          setPosition(next);
          onPositionChange?.(next);
        }}
        // A 1px thumb makes the divider land exactly under the pointer.
        className="peer absolute inset-0 z-10 m-0 size-full cursor-ew-resize touch-pan-y appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:w-px [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-background shadow-[0_0_0_1px_rgb(0_0_0/0.12)] peer-focus-visible:[&>span]:ring-2 peer-focus-visible:[&>span]:ring-ring peer-focus-visible:[&>span]:ring-offset-2 peer-active:[&>span]:scale-110"
        style={{ left: `${position}%` }}
      >
        <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-background text-foreground shadow-md transition-transform motion-reduce:transition-none">
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
            <path d="M7.500 5.500 3 10l4.500 4.500M12.500 5.500 17 10l-4.500 4.500" />
          </svg>
        </span>
      </div>
    </div>
  );
}
