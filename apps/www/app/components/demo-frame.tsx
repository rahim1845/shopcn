"use client";

/**
 * How each live demo is framed. Demos are the registry's own files, unedited;
 * this only decides the frame width (px) and, for page-sized components, the
 * zoom that fits them in a gallery tile. No entry = shrink to fit.
 */

import * as React from "react";
import { DemoLoader } from "./[name]/demo-loader";

const FRAMES: Record<string, { width?: number; zoom?: number }> = {
  "address-form": { width: 420, zoom: 0.75 },
  "add-to-cart-button": { width: 300 },
  "announcement-bar": { width: 420 },
  "bundle-builder": { width: 400, zoom: 0.85 },
  "buy-now-button": { width: 300 },
  "cart-drawer": { zoom: 1.2 },
  "cart-page": { width: 440, zoom: 0.8 },
  "cart-toast": { width: 380 },
  "category-card": { width: 260 },
  "checkout-steps": { width: 480, zoom: 0.8 },
  "delivery-estimate": { width: 360 },
  "express-checkout-buttons": { width: 340 },
  "filter-panel": { width: 280 },
  "image-compare": { width: 340 },
  "line-item": { width: 460, zoom: 0.75 },
  "order-confirmation": { width: 460, zoom: 0.7 },
  "order-history-item": { width: 420, zoom: 0.9 },
  "order-review-block": { width: 380, zoom: 0.85 },
  "order-summary": { width: 320 },
  "order-tracking-timeline": { width: 340 },
  "pagination-load-more": { width: 300 },
  "payment-method-selector": { width: 340, zoom: 0.9 },
  price: { zoom: 1.6 },
  "price-range-slider": { width: 340 },
  "product-badge": { zoom: 1.6 },
  "product-carousel": { width: 460, zoom: 0.85 },
  "product-card": { width: 236, zoom: 0.85 },
  "product-description-tabs": { width: 400 },
  "product-gallery": { width: 300, zoom: 0.8 },
  "product-grid": { width: 640, zoom: 0.6 },
  "promo-code-input": { width: 320 },
  "quantity-stepper": { zoom: 1.3 },
  "rating-stars": { zoom: 1.5 },
  "review-form": { width: 400, zoom: 0.8 },
  "reviews-section": { width: 480, zoom: 0.7 },
  "sale-countdown": { zoom: 1.15 },
  "search-bar": { width: 340 },
  "shipping-method-selector": { width: 340 },
  "shipping-progress-bar": { width: 340 },
  "shop-the-look": { width: 340, zoom: 0.7 },
  "size-guide": { width: 340 },
  "slide-to-confirm": { width: 340 },
  "stock-indicator": { zoom: 1.5 },
  "sticky-buy-bar": { width: 400, zoom: 0.9 },
  "store-nav": { width: 760, zoom: 0.5 },
  "trust-badges": { width: 420, zoom: 0.9 },
  "wishlist-toggle": { zoom: 1.4 },
  "brand-marquee": { width: 460, zoom: 0.9 },
  "depth-carousel": { width: 480, zoom: 0.75 },
  "glass-nav": { width: 560, zoom: 0.65 },
  "hero-carousel": { width: 640, zoom: 0.55 },
  "liquid-add-to-cart": { width: 300 },
  "liquid-shipping-bar": { width: 340 },
  "liquid-stepper": { zoom: 1.2 },
  "liquid-switch": { width: 340 },
  "order-celebration": { width: 340, zoom: 0.9 },
  "particle-image": { width: 280, zoom: 0.8 },
  "product-feed": { width: 320, zoom: 0.5 },
  "scroll-story": { width: 360, zoom: 0.6 },
  "sold-out-dissolve": { width: 260, zoom: 0.8 },
  "swipe-stack": { width: 288, zoom: 0.65 },
  "wishlist-burst": { zoom: 1.4 },
};

export function frameFor(name: string) {
  return FRAMES[name] ?? {};
}

/**
 * Fixed-width frames become query containers, so site.css can correct
 * components that lay themselves out by window width.
 */
export function frameStyle(width: number | string | undefined, zoom?: number): React.CSSProperties {
  return { width, zoom, containerType: width === undefined ? undefined : "inline-size" };
}

/** Demo links point at a store that isn't there; keep visitors on the page. */
export function stopDemoLinks(event: React.MouseEvent) {
  if ((event.target as Element).closest?.("a[href]")) event.preventDefault();
}

const never = () => () => {};

/**
 * Rendered in the browser only. Demos format dates and money in the visitor's
 * locale, which the server can't know, so server HTML would mismatch and
 * React would throw the page away and rebuild it.
 */
export const Demo = React.memo(function Demo({ name }: { name: string }) {
  const mounted = React.useSyncExternalStore(never, () => true, () => false);
  return mounted ? <DemoLoader name={name} /> : <div className="h-24 w-52 max-w-full" />;
});
