"use client";

/**
 * Static map from component name → live demo (each demo ships its own state
 * switcher). Explicit imports keep bundling predictable; a component without
 * a demo entry fails the docs build review immediately.
 */

import type * as React from "react";
import AddToCartButtonDemo from "@/registry/add-to-cart-button/demo";
import BuyNowButtonDemo from "@/registry/buy-now-button/demo";
import CartDrawerDemo from "@/registry/cart-drawer/demo";
import CartPageDemo from "@/registry/cart-page/demo";
import LineItemDemo from "@/registry/line-item/demo";
import OrderSummaryDemo from "@/registry/order-summary/demo";
import PriceDemo from "@/registry/price/demo";
import ProductBadgeDemo from "@/registry/product-badge/demo";
import ProductCardDemo from "@/registry/product-card/demo";
import ProductDescriptionTabsDemo from "@/registry/product-description-tabs/demo";
import ProductGalleryDemo from "@/registry/product-gallery/demo";
import ProductGridDemo from "@/registry/product-grid/demo";
import PromoCodeInputDemo from "@/registry/promo-code-input/demo";
import QuantityStepperDemo from "@/registry/quantity-stepper/demo";
import RatingStarsDemo from "@/registry/rating-stars/demo";
import ReviewsSectionDemo from "@/registry/reviews-section/demo";
import StockIndicatorDemo from "@/registry/stock-indicator/demo";
import VariantSelectorDemo from "@/registry/variant-selector/demo";
import WishlistToggleDemo from "@/registry/wishlist-toggle/demo";

const DEMOS: Record<string, React.ComponentType> = {
  "add-to-cart-button": AddToCartButtonDemo,
  "buy-now-button": BuyNowButtonDemo,
  "cart-drawer": CartDrawerDemo,
  "cart-page": CartPageDemo,
  "line-item": LineItemDemo,
  "order-summary": OrderSummaryDemo,
  price: PriceDemo,
  "product-badge": ProductBadgeDemo,
  "product-card": ProductCardDemo,
  "product-description-tabs": ProductDescriptionTabsDemo,
  "product-gallery": ProductGalleryDemo,
  "product-grid": ProductGridDemo,
  "promo-code-input": PromoCodeInputDemo,
  "quantity-stepper": QuantityStepperDemo,
  "rating-stars": RatingStarsDemo,
  "reviews-section": ReviewsSectionDemo,
  "stock-indicator": StockIndicatorDemo,
  "variant-selector": VariantSelectorDemo,
  "wishlist-toggle": WishlistToggleDemo,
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
