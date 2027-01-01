"use client";

/**
 * product-feed — one product per screen, scrolled like a video feed. Only the
 * one in view plays. Contract in ./context.json.
 */

import * as React from "react";
import type { Product } from "@/lib/commerce-types";
import { useIntensity, useSnapTrack } from "@/lib/motion";
import type { Intensity } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  add: "Add to cart",
  added: "Added",
  soldOut: "Sold out",
  save: (title: string) => `Save ${title}`,
  mute: "Turn sound off",
  unmute: "Turn sound on",
  play: "Play",
  pause: "Pause",
  previous: "Previous product",
  next: "Next product",
  position: (at: number, total: number) => `${at} of ${total}`,
  loading: "Loading products",
};

export interface FeedVideo {
  src: string;
  poster?: string;
  /** WebVTT captions. Needed whenever somebody speaks. */
  captionsSrc?: string;
}

export interface FeedItem {
  product: Product;
  /** Without one the product photo is shown instead. */
  video?: FeedVideo;
  caption?: string;
}

export interface ProductFeedProps extends Omit<React.ComponentPropsWithoutRef<"section">, "children" | "onSelect"> {
  /** Names the feed: "Shop the videos". */
  label: string;
  items: FeedItem[];
  onAdd?: (product: Product) => void;
  /** Products already in the cart. */
  addedIds?: string[];
  onSave?: (product: Product, saved: boolean) => void;
  savedIds?: string[];
  hrefBase?: string;
  locale?: string;
  loading?: boolean;
  /** `none`, or a system set to less motion, never starts a video by itself. */
  intensity?: Intensity;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function ProductFeed({
  label,
  items,
  onAdd,
  addedIds = [],
  onSave,
  savedIds = [],
  hrefBase = "/products",
  locale,
  loading = false,
  intensity: wanted,
  labels: labelOverrides,
  className,
  ...rest
}: ProductFeedProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const intensity = useIntensity(wanted);
  const track = React.useRef<HTMLDivElement>(null);
  const [muted, setMuted] = React.useState(true);
  /** null = let it play by itself when motion is welcome. */
  const [choice, setChoice] = React.useState<boolean | null>(null);
  const playing = choice ?? intensity !== "none";

  const { index, go } = useSnapTrack(track, {
    axis: "y",
    count: loading ? 0 : items.length,
    intensity,
    onFrame: (slide, distance) => {
      const media = slide.querySelector<HTMLElement>("[data-media]");
      const words = slide.querySelector<HTMLElement>("[data-words]");
      const d = Math.max(-1, Math.min(1, distance));
      const still = intensity === "none";
      if (media) media.style.transform = still ? "" : `translateY(${-d * (intensity === "bold" ? 30 : 14)}%) scale(${intensity === "bold" ? 1 + Math.abs(d) * 0.15 : 1})`;
      if (words) {
        words.style.opacity = still ? "" : String(Math.max(0, 1 - Math.abs(d) * 1.8));
        words.style.transform = still ? "" : `translateY(${d * 24}px)`;
      }
    },
  });

  React.useEffect(() => {
    track.current?.querySelectorAll("video").forEach((video) => {
      if (Number(video.dataset.index) === index && playing) void video.play()?.catch(() => {});
      else video.pause();
    });
  }, [index, playing, items]);

  const frame = "relative mx-auto h-[34rem] max-h-[85svh] w-full max-w-80 overflow-hidden rounded-3xl";
  if (loading) {
    return (
      <div aria-busy="true" className={cn(frame, "animate-pulse bg-muted", className)}>
        <span role="status" className="sr-only">{labels.loading}</span>
      </div>
    );
  }
  if (items.length === 0) return null;

  const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";
  const round = cn("grid size-11 place-items-center rounded-full bg-black/45 backdrop-blur-sm transition-transform hover:bg-black/65 motion-safe:active:scale-90 aria-disabled:opacity-40", ring);
  const icon = (path: string, filled = false) => (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
  const current = items[index]!;

  return (
    <section aria-label={label} className={cn(frame, "bg-neutral-900 text-white", className)} {...rest}>
      <div
        ref={track}
        // Scrolls with the arrow keys once focused.
        tabIndex={0}
        role="group"
        aria-label={label}
        className={cn("size-full snap-y snap-mandatory overflow-y-auto overflow-x-hidden overscroll-contain rounded-3xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", ring, "focus-visible:ring-inset")}
      >
        {items.map(({ product, video, caption }, i) => {
          const image = product.featuredImage ?? product.images[0];
          const soldOut = product.variants.every((variant) => !variant.availableForSale);
          const added = addedIds.includes(product.id);
          return (
            <article key={product.id} className="relative h-full w-full snap-center snap-always overflow-hidden bg-neutral-900">
              <div data-media className="absolute inset-0">
                {video ? (
                  <video
                    data-index={i}
                    src={video.src}
                    poster={video.poster ?? image?.src}
                    muted={muted}
                    loop
                    playsInline
                    // Only the next one is worth fetching early.
                    preload={Math.abs(i - index) <= 1 ? "metadata" : "none"}
                    aria-label={product.title}
                    className="size-full object-cover"
                  >
                    {video.captionsSrc ? <track kind="captions" src={video.captionsSrc} default /> : null}
                  </video>
                ) : image ? (
                  <img src={image.src} alt={image.alt} className="size-full object-cover" />
                ) : null}
              </div>
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/90 via-black/55 to-transparent" />
              <div data-words className="absolute inset-x-0 bottom-0 space-y-3 p-5 pe-20">
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold leading-snug">
                    <a href={`${hrefBase}/${product.handle}`} className={cn("line-clamp-2 rounded-sm", ring)}>
                      {product.title}
                    </a>
                  </h3>
                  {caption ? <p className="line-clamp-2 text-sm text-white/85">{caption}</p> : null}
                  <p className="text-sm font-medium">
                    <Price value={product.priceRange.min} locale={locale} />
                  </p>
                </div>
                {onAdd ? (
                  <button
                    type="button"
                    disabled={soldOut}
                    onClick={() => onAdd(product)}
                    className={cn("min-h-11 rounded-full bg-white px-5 text-sm font-medium text-black transition-transform motion-safe:active:scale-95 disabled:bg-white/25 disabled:text-white", ring, "focus-visible:ring-offset-2 focus-visible:ring-offset-black")}
                  >
                    {soldOut ? labels.soldOut : added ? labels.added : labels.add}
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      <div className="absolute bottom-5 end-4 flex flex-col gap-2.5">
        {onSave ? (
          <button
            type="button"
            aria-label={labels.save(current.product.title)}
            aria-pressed={savedIds.includes(current.product.id)}
            onClick={() => onSave(current.product, !savedIds.includes(current.product.id))}
            className={round}
          >
            {icon("M12 20.500 4.700 13.200a5 5 0 0 1 7.100-7.100l.2.2.2-.2a5 5 0 0 1 7.100 7.100Z", savedIds.includes(current.product.id))}
          </button>
        ) : null}
        {current.video ? (
          <>
            <button type="button" aria-label={playing ? labels.pause : labels.play} onClick={() => setChoice(!playing)} className={round}>
              {icon(playing ? "M9 6v12M15 6v12" : "M8 6l10 6-10 6z")}
            </button>
            <button type="button" aria-label={muted ? labels.unmute : labels.mute} onClick={() => setMuted(!muted)} className={round}>
              {icon(muted ? "M5 9.500v5h3l4 3.500V6L8 9.500zM16 10l4 4M20 10l-4 4" : "M5 9.500v5h3l4 3.500V6L8 9.500zM15.500 9.500a4 4 0 0 1 0 5M18 7.500a7 7 0 0 1 0 9")}
            </button>
          </>
        ) : null}
        <button type="button" aria-label={labels.previous} aria-disabled={index === 0 || undefined} onClick={() => go(index - 1)} className={round}>
          {icon("m6 14.500 6-6 6 6")}
        </button>
        <button type="button" aria-label={labels.next} aria-disabled={index === items.length - 1 || undefined} onClick={() => go(index + 1)} className={round}>
          {icon("m6 9.500 6 6 6-6")}
        </button>
      </div>
      <p role="status" className="absolute start-4 top-4 rounded-full bg-black/45 px-3 py-1 text-xs font-medium tabular-nums backdrop-blur-sm">
        {labels.position(index + 1, items.length)}
      </p>
    </section>
  );
}
