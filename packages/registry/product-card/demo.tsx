"use client";

import * as React from "react";
import type { Product } from "@/lib/commerce-types";
import { mug, tee } from "@/lib/fixtures";
import { stateLabel } from "@/lib/state-label";
import { cn } from "@/lib/utils";
import { ProductCard } from "./product-card";

const STATES = ["default", "sale", "outOfStock", "noReviews", "longTitle", "loading"] as const;
type DemoState = (typeof STATES)[number];

const saleTee: Product = { ...tee, priceRange: { min: { amount: 2800, currencyCode: "USD" }, max: { amount: 2800, currencyCode: "USD" } } };
const oosTee: Product = { ...tee, variants: tee.variants.map((v) => ({ ...v, availableForSale: false })) };

export default function ProductCardDemo() {
  const [state, setState] = React.useState<DemoState>("default");

  const product =
    state === "sale" ? saleTee
    : state === "outOfStock" ? oosTee
    : state === "noReviews" || state === "longTitle" ? mug
    : tee;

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
              state === s
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {stateLabel(s)}
          </button>
        ))}
      </div>

      <div className="max-w-56">
        <ProductCard
          key={state}
          product={product}
          hoverImage={state === "default" ? { src: "/img/look.webp", alt: "" } : undefined}
          badge={state === "sale" ? "-20%" : state === "default" ? "New" : undefined}
          loading={state === "loading"}
        />
      </div>
    </div>
  );
}
