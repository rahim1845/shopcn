"use client";

import * as React from "react";
import type { Cart, LineItem } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { PromoCodeInput } from "@/registry/promo-code-input/promo-code-input";
import { CartPage } from "./cart-page";

const STATES = ["default", "empty", "updating", "loading"] as const;
type DemoState = (typeof STATES)[number];

const initialLines: LineItem[] = [
  { id: "l1", productId: "p1", variantId: "v1", title: "Heavyweight Organic Tee", variantTitle: "Black / M", image: { src: "/img/tee.webp", alt: "" }, quantity: 2, unitPrice: usd(3500), compareAtUnitPrice: usd(4500), lineTotal: usd(7000) },
  { id: "l2", productId: "p2", variantId: "v2", title: "Stoneware Mug", variantTitle: "350ml", image: { src: "/img/mug.webp", alt: "" }, quantity: 1, unitPrice: usd(2200), lineTotal: usd(2200) },
];

export default function CartPageDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [lines, setLines] = React.useState(initialLines);

  const cart: Cart = React.useMemo(() => {
    const subtotal = lines.reduce((sum, l) => sum + l.unitPrice.amount * l.quantity, 0);
    return {
      lines: state === "empty" ? [] : lines,
      totalQuantity: state === "empty" ? 0 : lines.reduce((s, l) => s + l.quantity, 0),
      cost: { subtotal: usd(subtotal), total: usd(subtotal) },
    };
  }, [lines, state]);

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setLines(initialLines); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <CartPage
        headingAs="h2"
        cart={cart}
        loading={state === "loading"}
        updatingLineIds={state === "updating" ? ["l1"] : []}
        onQuantityChange={(id, q) => setLines((prev) => prev.map((l) => (l.id === id ? { ...l, quantity: q } : l)))}
        onRemove={(id) => setLines((prev) => prev.filter((l) => l.id !== id))}
        onCheckout={() => {}}
        continueHref="#catalog"
        promoSlot={<PromoCodeInput onApply={async () => {}} />}
      />
    </div>
  );
}
