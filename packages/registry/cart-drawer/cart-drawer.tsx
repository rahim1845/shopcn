"use client";

/**
 * cart-drawer — modal slide-over cart. Contract in ./context.json.
 * Built on the Radix Dialog primitive (shadcn Sheet conventions): focus
 * trap, focus restore, Escape and overlay close come from the primitive.
 */

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { Cart } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { LineItem } from "@/registry/line-item/line-item";
import { Price } from "@/registry/price/price";

const DEFAULT_LABELS = {
  title: (count: number) => `Cart (${count})`,
  close: "Close cart",
  empty: "Your cart is empty.",
  continueShopping: "Continue shopping",
  subtotal: "Subtotal",
  totalsNote: "Taxes and shipping calculated at checkout.",
  checkout: "Checkout",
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

/**
 * Keyframes, not transitions: the dialog waits for an animation to end before
 * it leaves the page, so closing is as smooth as opening.
 */
const MOTION = `
@keyframes shopcn-drawer-in { from { transform: translateX(var(--shopcn-off)) } }
@keyframes shopcn-drawer-out { to { transform: translateX(var(--shopcn-off)) } }
@keyframes shopcn-fade-in { from { opacity: 0 } }
@keyframes shopcn-fade-out { to { opacity: 0 } }
`;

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
      {/* Outside the portal, which drops its children before they finish leaving. */}
      <style>{MOTION}</style>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 motion-safe:data-[state=closed]:animate-[shopcn-fade-out_220ms_ease-in_forwards] motion-safe:data-[state=open]:animate-[shopcn-fade-in_300ms_ease-out]" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            "fixed inset-y-0 end-0 z-50 flex w-full max-w-sm flex-col bg-background shadow-lg outline-none",
            "[--shopcn-off:100%] rtl:[--shopcn-off:-100%] motion-safe:data-[state=closed]:animate-[shopcn-drawer-out_240ms_cubic-bezier(0.4,0,1,1)_forwards] motion-safe:data-[state=open]:animate-[shopcn-drawer-in_420ms_cubic-bezier(0.2,0.9,0.25,1)]",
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
                  <LineItem
                    key={line.id}
                    line={line}
                    updating={updatingLineIds.includes(line.id)}
                    // The drawer is an editing surface by contract — keep rows
                    // editable even when the consumer wires callbacks later.
                    onQuantityChange={onQuantityChange ?? (() => {})}
                    onRemove={onRemove ?? (() => {})}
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
