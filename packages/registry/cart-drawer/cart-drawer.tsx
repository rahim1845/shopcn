"use client";

/**
 * cart-drawer — modal slide-over cart. Contract in ./context.json.
 * Built on the Radix Dialog primitive (shadcn Sheet conventions): focus
 * trap, focus restore, Escape and overlay close come from the primitive.
 */

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { Cart, LineItem } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  title: (count: number) => `Cart (${count})`,
  close: "Close cart",
  empty: "Your cart is empty.",
  continueShopping: "Continue shopping",
  subtotal: "Subtotal",
  totalsNote: "Taxes and shipping calculated at checkout.",
  checkout: "Checkout",
  decrease: (title: string) => `Decrease quantity of ${title}`,
  increase: (title: string) => `Increase quantity of ${title}`,
  quantity: (quantity: number) => `Quantity: ${quantity}`,
  remove: (title: string) => `Remove ${title}`,
  loading: "Loading cart",
};

export interface CartDrawerProps {
  cart: Cart;
  /** Controlled open state (pair with onOpenChange). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the drawer — usually the store-nav cart button. */
  trigger?: React.ReactNode;
  onQuantityChange?: (lineId: string, quantity: number) => void;
  onRemove?: (lineId: string) => void;
  onCheckout?: () => void;
  /** Line ids with a mutation in flight — their controls disable politely. */
  updatingLineIds?: string[];
  /** Cart data still streaming: skeleton lines. */
  loading?: boolean;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

function Line({
  line,
  updating,
  labels,
  onQuantityChange,
  onRemove,
}: {
  line: LineItem;
  updating: boolean;
  labels: typeof DEFAULT_LABELS;
  onQuantityChange?: (lineId: string, quantity: number) => void;
  onRemove?: (lineId: string) => void;
}) {
  const controlCls =
    "inline-flex size-7 items-center justify-center rounded-md border border-input text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-50";
  const guard = (fn: () => void) => () => {
    if (!updating) fn();
  };
  return (
    <li className="flex gap-3 py-4">
      {line.image ? (
        <img
          src={line.image.src}
          alt={line.image.alt}
          className="size-16 shrink-0 rounded-md border border-border object-cover"
        />
      ) : (
        <div aria-hidden="true" className="size-16 shrink-0 rounded-md bg-muted" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-sm font-medium">{line.title}</p>
        {line.variantTitle ? (
          <p className="text-xs text-muted-foreground">{line.variantTitle}</p>
        ) : null}
        <div className="mt-auto flex items-center gap-1.5">
          <button
            type="button"
            className={controlCls}
            aria-label={labels.decrease(line.title)}
            aria-disabled={updating || line.quantity <= 1 || undefined}
            onClick={guard(() => {
              if (line.quantity > 1) onQuantityChange?.(line.id, line.quantity - 1);
            })}
          >
            −
          </button>
          <span className="min-w-6 text-center text-sm tabular-nums">
            <span className="sr-only">{labels.quantity(line.quantity)}</span>
            <span aria-hidden="true">{line.quantity}</span>
          </span>
          <button
            type="button"
            className={controlCls}
            aria-label={labels.increase(line.title)}
            aria-disabled={updating || undefined}
            onClick={guard(() => onQuantityChange?.(line.id, line.quantity + 1))}
          >
            +
          </button>
          <button
            type="button"
            className="ms-2 text-xs text-muted-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-50"
            aria-disabled={updating || undefined}
            onClick={guard(() => onRemove?.(line.id))}
          >
            {labels.remove(line.title)}
          </button>
        </div>
      </div>
      <div className="text-end">
        <Price
          value={
            line.compareAtUnitPrice
              ? { current: line.unitPrice, compareAt: line.compareAtUnitPrice }
              : line.unitPrice
          }
          className="text-sm"
        />
      </div>
    </li>
  );
}

export function CartDrawer({
  cart,
  open,
  onOpenChange,
  trigger,
  onQuantityChange,
  onRemove,
  onCheckout,
  updatingLineIds = [],
  loading = false,
  labels: labelOverrides,
  className,
}: CartDrawerProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const empty = !loading && cart.lines.length === 0;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger> : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            "fixed inset-y-0 end-0 z-50 flex w-full max-w-sm flex-col bg-background shadow-lg outline-none",
            className
          )}
        >
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <DialogPrimitive.Title className="text-base font-semibold">
              {labels.title(cart.totalQuantity)}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={labels.close}
            >
              <span aria-hidden="true">✕</span>
            </DialogPrimitive.Close>
          </header>

          {loading ? (
            <div aria-busy="true" aria-label={labels.loading} role="group" className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {[0, 1, 2].map((i) => (
                <div key={i} aria-hidden="true" className="flex gap-3">
                  <div className="size-16 animate-pulse rounded-md bg-muted" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-3.5 w-3/4 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : empty ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4">
              <p className="text-sm text-muted-foreground">{labels.empty}</p>
              <DialogPrimitive.Close className="rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {labels.continueShopping}
              </DialogPrimitive.Close>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-border overflow-y-auto px-4">
                {cart.lines.map((line) => (
                  <Line
                    key={line.id}
                    line={line}
                    updating={updatingLineIds.includes(line.id)}
                    labels={labels}
                    onQuantityChange={onQuantityChange}
                    onRemove={onRemove}
                  />
                ))}
              </ul>
              <footer className="space-y-3 border-t border-border px-4 py-4">
                <div
                  role="status"
                  aria-busy={updatingLineIds.length > 0 || undefined}
                  className="flex items-center justify-between text-sm font-medium"
                >
                  <span>{labels.subtotal}</span>
                  <Price value={cart.cost.subtotal} />
                </div>
                <p className="text-xs text-muted-foreground">{labels.totalsNote}</p>
                <button
                  type="button"
                  onClick={onCheckout}
                  className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {labels.checkout}
                </button>
              </footer>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
