"use client";

/**
 * Static map from component name → live demo (each demo ships its own state
 * switcher). Explicit imports keep bundling predictable; a component without
 * a demo entry fails the docs build review immediately.
 */

import type * as React from "react";
import AddToCartButtonDemo from "@/registry/add-to-cart-button/demo";
import CartDrawerDemo from "@/registry/cart-drawer/demo";
import CartPageDemo from "@/registry/cart-page/demo";
import LineItemDemo from "@/registry/line-item/demo";
import OrderSummaryDemo from "@/registry/order-summary/demo";
import PriceDemo from "@/registry/price/demo";
import ProductCardDemo from "@/registry/product-card/demo";
import PromoCodeInputDemo from "@/registry/promo-code-input/demo";
import VariantSelectorDemo from "@/registry/variant-selector/demo";

const DEMOS: Record<string, React.ComponentType> = {
  "add-to-cart-button": AddToCartButtonDemo,
  "cart-drawer": CartDrawerDemo,
  "cart-page": CartPageDemo,
  "line-item": LineItemDemo,
  "order-summary": OrderSummaryDemo,
  price: PriceDemo,
  "product-card": ProductCardDemo,
  "promo-code-input": PromoCodeInputDemo,
  "variant-selector": VariantSelectorDemo,
};

export function DemoLoader({ name }: { name: string }) {
  const Demo = DEMOS[name];
  if (!Demo) {
    return (
      <p className="text-sm text-muted-foreground">
        No live demo registered for this component yet.
      </p>
    );
  }
  return <Demo />;
}
