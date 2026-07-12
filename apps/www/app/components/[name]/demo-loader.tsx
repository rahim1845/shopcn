"use client";

/**
 * Static map from component name → live demo (each demo ships its own state
 * switcher). Explicit imports keep bundling predictable; a component without
 * a demo entry fails the docs build review immediately.
 */

import type * as React from "react";
import AddToCartButtonDemo from "@/registry/add-to-cart-button/demo";
import CartDrawerDemo from "@/registry/cart-drawer/demo";
import PriceDemo from "@/registry/price/demo";
import ProductCardDemo from "@/registry/product-card/demo";
import VariantSelectorDemo from "@/registry/variant-selector/demo";

const DEMOS: Record<string, React.ComponentType> = {
  "add-to-cart-button": AddToCartButtonDemo,
  "cart-drawer": CartDrawerDemo,
  price: PriceDemo,
  "product-card": ProductCardDemo,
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
