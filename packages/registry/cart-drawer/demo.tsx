"use client";

import * as React from "react";
import type { Cart } from "@/lib/commerce-types";
import { usd } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { CartDrawer } from "./cart-drawer";

const STATES = ["default", "empty", "updating", "loading"] as const;
type DemoState = (typeof STATES)[number];

const filled: Cart = {
  id: "cart_demo",
  totalQuantity: 3,
  lines: [
    { id: "l1", productId: "p1", variantId: "v1", title: "Heavyweight Organic Tee", variantTitle: "Black / M", image: { src: "/img/tee.webp", alt: "" }, quantity: 2, unitPrice: usd(3500), compareAtUnitPrice: usd(4500), lineTotal: usd(7000) },
    { id: "l2", productId: "p2", variantId: "v2", title: "Stoneware Mug", variantTitle: "350ml", image: { src: "/img/mug.webp", alt: "" }, quantity: 1, unitPrice: usd(2200), lineTotal: usd(2200) },
  ],
  cost: { subtotal: usd(9200), total: usd(9200) },
};
const empty: Cart = { lines: [], totalQuantity: 0, cost: { subtotal: usd(0), total: usd(0) } };

export default function CartDrawerDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [open, setOpen] = React.useState(false);
  const [log, setLog] = React.useState("—");

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => { setState(s); setOpen(false); }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <CartDrawer
        cart={state === "empty" ? empty : filled}
        open={open}
        onOpenChange={setOpen}
        loading={state === "loading"}
        updatingLineIds={state === "updating" ? ["l1"] : []}
        trigger={
          <button className="w-fit rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-muted">
            Open cart ({state === "empty" ? 0 : 3})
          </button>
        }
        onQuantityChange={(id, q) => setLog(`onQuantityChange(${id}, ${q})`)}
        onRemove={(id) => setLog(`onRemove(${id})`)}
        onCheckout={() => setLog("onCheckout()")}
      />

      <p className="border-t pt-3 font-mono text-xs text-muted-foreground">last event → {log}</p>
    </div>
  );
}
