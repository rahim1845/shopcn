"use client";

/**
 * Component name -> live demo (each demo ships its own state switcher). Every
 * import is written out so bundling stays predictable, and lazy so a page
 * downloads only the demos it shows.
 */

import * as React from "react";

const DEMOS: Record<string, React.ComponentType> = {
  "add-to-cart-button": React.lazy(() => import("@/registry/add-to-cart-button/demo")),
  "address-form": React.lazy(() => import("@/registry/address-form/demo")),
  "announcement-bar": React.lazy(() => import("@/registry/announcement-bar/demo")),
  "brand-marquee": React.lazy(() => import("@/registry/brand-marquee/demo")),
  breadcrumbs: React.lazy(() => import("@/registry/breadcrumbs/demo")),
  "bundle-builder": React.lazy(() => import("@/registry/bundle-builder/demo")),
  "buy-now-button": React.lazy(() => import("@/registry/buy-now-button/demo")),
  "cart-drawer": React.lazy(() => import("@/registry/cart-drawer/demo")),
  "cart-page": React.lazy(() => import("@/registry/cart-page/demo")),
  "cart-toast": React.lazy(() => import("@/registry/cart-toast/demo")),
  "category-card": React.lazy(() => import("@/registry/category-card/demo")),
  "checkout-steps": React.lazy(() => import("@/registry/checkout-steps/demo")),
  "delivery-estimate": React.lazy(() => import("@/registry/delivery-estimate/demo")),
  "depth-carousel": React.lazy(() => import("@/registry/depth-carousel/demo")),
  "express-checkout-buttons": React.lazy(() => import("@/registry/express-checkout-buttons/demo")),
  "filter-panel": React.lazy(() => import("@/registry/filter-panel/demo")),
  "glass-nav": React.lazy(() => import("@/registry/glass-nav/demo")),
  "hero-carousel": React.lazy(() => import("@/registry/hero-carousel/demo")),
  "image-compare": React.lazy(() => import("@/registry/image-compare/demo")),
  "line-item": React.lazy(() => import("@/registry/line-item/demo")),
  "liquid-add-to-cart": React.lazy(() => import("@/registry/liquid-add-to-cart/demo")),
  "liquid-shipping-bar": React.lazy(() => import("@/registry/liquid-shipping-bar/demo")),
  "liquid-stepper": React.lazy(() => import("@/registry/liquid-stepper/demo")),
  "liquid-switch": React.lazy(() => import("@/registry/liquid-switch/demo")),
  "order-celebration": React.lazy(() => import("@/registry/order-celebration/demo")),
  "order-confirmation": React.lazy(() => import("@/registry/order-confirmation/demo")),
  "order-history-item": React.lazy(() => import("@/registry/order-history-item/demo")),
  "order-review-block": React.lazy(() => import("@/registry/order-review-block/demo")),
  "order-summary": React.lazy(() => import("@/registry/order-summary/demo")),
  "order-tracking-timeline": React.lazy(() => import("@/registry/order-tracking-timeline/demo")),
  "pagination-load-more": React.lazy(() => import("@/registry/pagination-load-more/demo")),
  "particle-image": React.lazy(() => import("@/registry/particle-image/demo")),
  "payment-method-selector": React.lazy(() => import("@/registry/payment-method-selector/demo")),
  price: React.lazy(() => import("@/registry/price/demo")),
  "price-range-slider": React.lazy(() => import("@/registry/price-range-slider/demo")),
  "product-badge": React.lazy(() => import("@/registry/product-badge/demo")),
  "product-card": React.lazy(() => import("@/registry/product-card/demo")),
  "product-carousel": React.lazy(() => import("@/registry/product-carousel/demo")),
  "product-description-tabs": React.lazy(() => import("@/registry/product-description-tabs/demo")),
  "product-feed": React.lazy(() => import("@/registry/product-feed/demo")),
  "product-gallery": React.lazy(() => import("@/registry/product-gallery/demo")),
  "product-grid": React.lazy(() => import("@/registry/product-grid/demo")),
  "promo-code-input": React.lazy(() => import("@/registry/promo-code-input/demo")),
  "quantity-stepper": React.lazy(() => import("@/registry/quantity-stepper/demo")),
  "rating-stars": React.lazy(() => import("@/registry/rating-stars/demo")),
  "review-form": React.lazy(() => import("@/registry/review-form/demo")),
  "reviews-section": React.lazy(() => import("@/registry/reviews-section/demo")),
  "sale-countdown": React.lazy(() => import("@/registry/sale-countdown/demo")),
  "scroll-story": React.lazy(() => import("@/registry/scroll-story/demo")),
  "search-bar": React.lazy(() => import("@/registry/search-bar/demo")),
  "shipping-method-selector": React.lazy(() => import("@/registry/shipping-method-selector/demo")),
  "shipping-progress-bar": React.lazy(() => import("@/registry/shipping-progress-bar/demo")),
  "shop-the-look": React.lazy(() => import("@/registry/shop-the-look/demo")),
  "size-guide": React.lazy(() => import("@/registry/size-guide/demo")),
  "slide-to-confirm": React.lazy(() => import("@/registry/slide-to-confirm/demo")),
  "sold-out-dissolve": React.lazy(() => import("@/registry/sold-out-dissolve/demo")),
  "sort-dropdown": React.lazy(() => import("@/registry/sort-dropdown/demo")),
  "sticky-buy-bar": React.lazy(() => import("@/registry/sticky-buy-bar/demo")),
  "stock-indicator": React.lazy(() => import("@/registry/stock-indicator/demo")),
  "store-nav": React.lazy(() => import("@/registry/store-nav/demo")),
  "swipe-stack": React.lazy(() => import("@/registry/swipe-stack/demo")),
  "trust-badges": React.lazy(() => import("@/registry/trust-badges/demo")),
  "variant-selector": React.lazy(() => import("@/registry/variant-selector/demo")),
  "wishlist-burst": React.lazy(() => import("@/registry/wishlist-burst/demo")),
  "wishlist-toggle": React.lazy(() => import("@/registry/wishlist-toggle/demo")),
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
  return (
    <React.Suspense fallback={<div className="h-24" />}>
      <Demo />
    </React.Suspense>
  );
}
