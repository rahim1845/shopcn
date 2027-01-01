"use client";

import * as React from "react";
import { bottle, tee, tote } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ProductFeed } from "./product-feed";
import type { FeedItem } from "./product-feed";

const STATES = ["default", "soldOut", "loading"] as const;
type DemoState = (typeof STATES)[number];

export default function ProductFeedDemo() {
  const [state, setState] = React.useState<DemoState>("default");
  const [added, setAdded] = React.useState<string[]>([]);
  const [saved, setSaved] = React.useState<string[]>([]);

  // Photos here. Pass `video` on an item and it plays while it is in view.
  const items: FeedItem[] = [
    { product: tote, caption: "Waxed by hand, so rain rolls right off." },
    { product: tee, caption: "Heavy cotton that keeps its shape." },
    { product: bottle, caption: "Cold for a day, hot for twelve hours." },
  ].map((item) =>
    state === "soldOut"
      ? { ...item, product: { ...item.product, variants: item.product.variants.map((v) => ({ ...v, availableForSale: false })) } }
      : item
  );

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Component state" className="flex flex-wrap gap-1">
        {STATES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={state === s}
            onClick={() => setState(s)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium",
              state === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <ProductFeed
        label="Shop the feed"
        className="h-[27rem]"
        items={items}
        addedIds={added}
        onAdd={(product) => setAdded((ids) => [...new Set([...ids, product.id])])}
        savedIds={saved}
        onSave={(product, on) => setSaved((ids) => (on ? [...ids, product.id] : ids.filter((id) => id !== product.id)))}
        loading={state === "loading"}
      />
    </div>
  );
}
