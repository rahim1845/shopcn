"use client";

/**
 * product-gallery — thumbnail-driven PDP gallery on APG tab semantics.
 * Contract in ./context.json.
 */

import * as React from "react";
import type { Image } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  thumbnails: "Product images",
  loading: "Loading images",
};

export interface ProductGalleryProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "onChange"> {
  images: Image[];
  /** Controlled override (e.g. the selected variant's image src). */
  activeImageSrc?: string;
  onImageChange?: (index: number) => void;
  /** CSS aspect-ratio for the main image box. */
  imageAspect?: string;
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function ProductGallery({
  images,
  activeImageSrc,
  onImageChange,
  imageAspect = "4 / 5",
  loading = false,
  labels: labelOverrides,
  className,
  ...rest
}: ProductGalleryProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const baseId = React.useId();
  const [internalIndex, setInternalIndex] = React.useState(0);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  // Variant-driven override: the LAST signal wins — a fresh activeImageSrc
  // repositions the gallery; browsing thumbnails afterwards moves it again.
  const overrideIndex = activeImageSrc
    ? images.findIndex((img) => img.src === activeImageSrc)
    : -1;
  const [lastOverride, setLastOverride] = React.useState(overrideIndex);
  if (overrideIndex !== lastOverride) {
    setLastOverride(overrideIndex);
    if (overrideIndex >= 0) setInternalIndex(overrideIndex);
  }
  const activeIndex = Math.min(Math.max(internalIndex, 0), images.length - 1);
  const [shown, setShown] = React.useState<{ now: number; before: number | null }>({ now: activeIndex, before: null });
  if (shown.now !== activeIndex) setShown({ now: activeIndex, before: shown.now });

  if (loading) {
    return (
      <div aria-busy="true" aria-label={labels.loading} role="group" className={cn("flex flex-col gap-2", className)} {...rest}>
        <div aria-hidden="true" className="w-full animate-pulse rounded-lg bg-muted" style={{ aspectRatio: imageAspect }} />
        <div aria-hidden="true" className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="size-14 animate-pulse rounded-md bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (images.length === 0) return null;
  const active = images[activeIndex]!;
  const previous = shown.before === null ? null : images[shown.before];

  const select = (index: number) => {
    setInternalIndex(index);
    onImageChange?.(index);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const isRtl = event.currentTarget.closest('[dir="rtl"]') !== null;
    let next: number | null = null;
    if (event.key === (isRtl ? "ArrowLeft" : "ArrowRight")) next = (index + 1) % images.length;
    else if (event.key === (isRtl ? "ArrowRight" : "ArrowLeft")) next = (index - 1 + images.length) % images.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = images.length - 1;
    if (next === null) return;
    event.preventDefault();
    tabRefs.current[next]?.focus();
    select(next); // automatic activation
  };

  return (
    <div className={cn("flex flex-col gap-2", className)} {...rest}>
      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${activeIndex}`}
        className="relative w-full overflow-hidden rounded-lg border border-border bg-muted"
        style={{ aspectRatio: imageAspect }}
      >
        {/* The last photo stays underneath, so the new one fades over it
            instead of over an empty box. */}
        {previous && previous.src !== active.src ? (
          <img src={previous.src} alt="" aria-hidden="true" className="absolute inset-0 size-full object-cover" />
        ) : null}
        <img
          key={active.src}
          src={active.src}
          alt={active.alt}
          className={cn(
            "relative size-full object-cover",
            previous && "transition-[opacity,scale] duration-400 ease-out motion-reduce:transition-none motion-safe:starting:scale-[1.02] motion-safe:starting:opacity-0"
          )}
        />
      </div>

      {images.length > 1 ? (
        <div role="tablist" aria-label={labels.thumbnails} className="flex flex-wrap gap-2">
          {images.map((image, index) => (
            <button
              key={image.src}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-selected={index === activeIndex}
              aria-controls={`${baseId}-panel`}
              tabIndex={index === activeIndex ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cn(
                "size-14 shrink-0 overflow-hidden rounded-md border transition-[box-shadow,scale] motion-safe:active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                index === activeIndex ? "border-primary ring-1 ring-primary" : "border-border"
              )}
            >
              <img src={image.src} alt={image.alt} className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
