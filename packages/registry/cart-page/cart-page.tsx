"use client";

/**
 * cart-page — full-page cart review. Contract in ./context.json.
 * A composition of line-item + order-summary; owns no cart math.
 */

import type * as React from "react";
import type { Cart } from "@/lib/commerce-types";
import { cn } from "@/lib/utils";
import { LineItem } from "@/registry/line-item/line-item";
import { OrderSummary } from "@/registry/order-summary/order-summary";

const DEFAULT_LABELS = {
  heading: (count: number) => `Your cart (${count} ${count === 1 ? "item" : "items"})`,
  headingLoading: "Your cart",
  empty: "Your cart is empty.",
  continueShopping: "Continue shopping",
  checkout: "Checkout",
  totalsNote: "Taxes and shipping calculated at checkout.",
  items: "Cart items",
};

export interface CartPageProps {
  cart: Cart;
  onQuantityChange?: (lineId: string, quantity: number) => void;
  onRemove?: (lineId: string) => void;
  /** Link target for checkout; wins over onCheckout. */
  checkoutHref?: string;
  onCheckout?: () => void;
  /** Catalog link for continue-shopping and the empty state. */
  continueHref?: string;
  /** Slot for a promo-code-input (or anything else) above the CTA. */
  promoSlot?: React.ReactNode;
  updatingLineIds?: string[];
  loading?: boolean;
  /** Use "h2" when the cart sits inside a page that already has a title. */
  headingAs?: "h1" | "h2";
  locale?: string;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

export function CartPage({
  cart,
  onQuantityChange,
  onRemove,
  checkoutHref,
  onCheckout,
  continueHref = "/",
  promoSlot,
  updatingLineIds = [],
  loading = false,
  headingAs: Heading = "h1",
  locale,
  labels: labelOverrides,
  className,
}: CartPageProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const empty = !loading && cart.lines.length === 0;
  const showTotalsNote = !cart.cost.shipping || !cart.cost.tax;

  const ctaCls =
    "inline-flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  if (empty) {
    return (
      <section className={cn("flex flex-col items-start gap-4", className)}>
        <Heading className="text-2xl font-semibold tracking-tight">{labels.heading(0)}</Heading>
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
        <a
          href={continueHref}
          className="rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {labels.continueShopping}
        </a>
      </section>
    );
  }

  return (
    <section className={cn("flex flex-col gap-6", className)}>
      <Heading className="text-2xl font-semibold tracking-tight">
        {loading ? labels.headingLoading : labels.heading(cart.totalQuantity)}
      </Heading>

      <div className="grid gap-8 md:grid-cols-[1fr_20rem]">
        <ul aria-label={labels.items} className="list-none divide-y divide-border p-0">
          {loading
            ? [0, 1, 2].map((i) => <LineItem key={i} line={cart.lines[0] ?? PLACEHOLDER} loading />)
            : cart.lines.map((line) => (
                <LineItem
                  key={line.id}
                  line={line}
                  showLineTotal
                  locale={locale}
                  updating={updatingLineIds.includes(line.id)}
                  onQuantityChange={onQuantityChange ?? (() => {})}
                  onRemove={onRemove ?? (() => {})}
                />
              ))}
        </ul>

        <div className="flex h-fit flex-col gap-4 rounded-lg border border-border p-4 md:sticky md:top-20">
          <OrderSummary
            cost={cart.cost}
            loading={loading}
            locale={locale}
            announceChanges
            showHeading
          />
          {!loading && showTotalsNote ? (
            <p className="text-xs text-muted-foreground">{labels.totalsNote}</p>
          ) : null}
          {!loading ? promoSlot : null}
          {!loading ? (
            checkoutHref ? (
              <a href={checkoutHref} className={ctaCls}>
                {labels.checkout}
              </a>
            ) : (
              <button type="button" onClick={onCheckout} className={ctaCls}>
                {labels.checkout}
              </button>
            )
          ) : null}
          <a
            href={continueHref}
            className="text-center text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            {labels.continueShopping}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Only used to shape skeleton rows when the cart streams in empty. */
const PLACEHOLDER = {
  id: "placeholder",
  productId: "",
  variantId: "",
  title: "",
  quantity: 1,
  unitPrice: { amount: 0, currencyCode: "USD" },
  lineTotal: { amount: 0, currencyCode: "USD" },
};
