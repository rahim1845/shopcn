"use client";

/**
 * particle-image — a product photo that gathers from particles, once, when it
 * is first seen or the photo changes. Contract in ./context.json.
 */

import * as React from "react";
import type { Image } from "@/lib/commerce-types";
import { playPieces, useIntensity } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = {
  failed: "Photo unavailable",
};

export interface ParticleImageProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  /** Change it, for example with the chosen color, and the new one gathers. */
  image: Image;
  /** CSS aspect-ratio of the box. */
  imageAspect?: string;
  loading?: boolean;
  /** `calm` unless the store says otherwise; `bold` for more, `none` for still. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function ParticleImage({
  image,
  imageAspect = "1 / 1",
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
  style,
  ...rest
}: ParticleImageProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const intensity = useIntensity(wanted);
  const photo = React.useRef<HTMLImageElement>(null);
  const [failed, setFailed] = React.useState<string | null>(null);

  React.useEffect(() => {
    const el = photo.current;
    if (!el || intensity === "none" || typeof IntersectionObserver === "undefined") return;
    let stop = () => {};
    let live = true;
    const show = () => {
      el.style.opacity = "";
    };
    const play = () => {
      if (live) stop = playPieces(el, "in", intensity, show);
    };
    // Hidden only once we know it can be drawn; without scripts it just shows.
    el.style.opacity = "0";
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.intersectionRatio < 0.35) {
          // Already scrolled past: just show it, never leave a hole behind.
          if (entry.boundingClientRect.top < 0) {
            seen.disconnect();
            show();
          }
          return;
        }
        seen.disconnect();
        if (el.complete) play();
        else {
          el.addEventListener("load", play, { once: true });
          el.addEventListener("error", show, { once: true });
        }
      },
      { threshold: [0, 0.35] }
    );
    seen.observe(el);
    return () => {
      live = false;
      seen.disconnect();
      el.removeEventListener("load", play);
      stop();
      show();
    };
  }, [image.src, intensity, loading]);

  if (loading) {
    return <div aria-hidden="true" className={cn("w-full animate-pulse rounded-2xl bg-muted", className)} style={{ aspectRatio: imageAspect, ...style }} />;
  }

  return (
    <div className={cn("relative w-full", className)} style={{ aspectRatio: imageAspect, ...style }} {...rest}>
      {failed === image.src ? (
        <div role="img" aria-label={image.alt} className="grid size-full place-items-center rounded-2xl bg-muted text-sm text-muted-foreground">
          {labels.failed}
        </div>
      ) : (
        <img
          key={image.src}
          ref={photo}
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          onError={() => setFailed(image.src)}
          className="absolute inset-0 size-full rounded-2xl object-cover"
        />
      )}
    </div>
  );
}
