"use client";

/**
 * cart-toast — "added to cart" with undo. Contract in ./context.json. It never
 * takes focus, and it waits while the shopper is pointing at it, focused in it
 * or on another tab.
 */

import * as React from "react";
import type { Image, Money } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  added: "Added to cart",
  adding: "Adding to cart…",
  viewCart: "View cart",
  undo: "Undo",
  dismiss: "Close",
};

export interface CartToastItem {
  /** Change it for every add, so adding the same product twice shows twice. */
  id: string;
  title: string;
  /** Variant and quantity: "Black / M, 2 pieces". */
  detail?: string;
  image?: Image;
  price?: Money;
}

export interface CartToastProps extends Omit<React.ComponentPropsWithoutRef<"div">, "role"> {
  /** What was just added; null shows nothing. */
  item: CartToastItem | null;
  /** Clear `item` here. */
  onDismiss: () => void;
  onUndo?: () => void;
  cartHref?: string;
  /** Time on screen, not counting pauses. Under 5 seconds is too short to use. */
  durationMs?: number;
  /** The add is still on its way to the server. */
  loading?: boolean;
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

export function CartToast({
  item,
  onDismiss,
  onUndo,
  cartHref = "/cart",
  durationMs = 8000,
  loading = false,
  locale,
  labels: labelOverrides,
  className,
  ...rest
}: CartToastProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [tabHidden, setTabHidden] = React.useState(false);
  const dismiss = React.useRef(onDismiss);
  React.useEffect(() => {
    dismiss.current = onDismiss;
  });

  React.useEffect(() => {
    const update = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  const id = item?.id;
  const left = React.useRef(durationMs);
  React.useEffect(() => {
    left.current = durationMs;
  }, [id, durationMs]);

  const waiting = id === undefined || loading || hovered || focused || tabHidden;
  React.useEffect(() => {
    if (waiting) return;
    const started = Date.now();
    const timer = setTimeout(() => dismiss.current(), left.current);
    return () => {
      clearTimeout(timer);
      // Leave at least two seconds after a pause, so it doesn't vanish at once.
      left.current = Math.max(2000, left.current - (Date.now() - started));
    };
  }, [waiting, id, durationMs]);

  const close = () => {
    // The toast unmounts under the pointer, so no leave event will come.
    setHovered(false);
    setFocused(false);
    onDismiss();
  };
  const button =
    "inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  return (
    <div
      className={cn("pointer-events-none fixed inset-x-4 bottom-4 z-50 sm:start-auto sm:w-96", className)}
      {...rest}
    >
      {/* Always in the page: screen readers miss regions that arrive full. */}
      <p role="status" className="sr-only">
        {item ? `${loading ? labels.adding : labels.added}: ${[item.title, item.detail].filter(Boolean).join(", ")}` : ""}
      </p>
      {item ? (
        <div
          key={item.id}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
          className="pointer-events-auto rounded-lg border border-border bg-background p-4 text-foreground shadow-lg transition duration-300 ease-out motion-reduce:transition-none motion-safe:starting:translate-y-3 motion-safe:starting:opacity-0"
        >
          <div className="flex items-start gap-3">
            {item.image ? (
              <img src={item.image.src} alt="" className="size-14 shrink-0 rounded-md bg-muted object-cover" />
            ) : null}
            <div className="min-w-0 flex-1 text-sm">
              <p className="flex items-center gap-1.5 font-semibold">
                {loading ? null : (
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 text-success" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round">
                    <path d="m4.500 10.500 3.500 3.500 7.500-8" />
                  </svg>
                )}
                {loading ? labels.adding : labels.added}
              </p>
              <p className="truncate">{item.title}</p>
              <p className="flex gap-2 text-muted-foreground">
                {item.detail ? <span className="truncate">{item.detail}</span> : null}
                {item.price ? <Price value={item.price} locale={locale} /> : null}
              </p>
            </div>
            <button
              type="button"
              aria-label={labels.dismiss}
              onClick={close}
              className="-me-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          {loading ? null : (
            <div className="mt-3 flex gap-2">
              <a href={cartHref} className={cn(button, "flex-1 bg-primary text-primary-foreground hover:bg-primary/90")}>
                {labels.viewCart}
              </a>
              {onUndo ? (
                <button
                  type="button"
                  onClick={() => {
                    onUndo();
                    close();
                  }}
                  className={cn(button, "border border-input hover:bg-muted")}
                >
                  {labels.undo}
                </button>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
