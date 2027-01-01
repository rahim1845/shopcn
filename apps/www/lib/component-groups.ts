/**
 * Gallery grouping, straight from the brief's component inventory (§5).
 * Anything in the registry but not listed here falls into "More", so a new
 * component can never silently disappear from the index.
 */

export const GROUPS: { id: string; label: string; names: string[] }[] = [
  { id: "product", label: "Product", names: ["product-card", "product-gallery", "image-compare", "shop-the-look", "price", "product-badge", "rating-stars", "reviews-section", "review-form", "product-description-tabs", "product-grid", "product-carousel", "depth-carousel", "product-feed", "scroll-story", "particle-image", "sold-out-dissolve"] },
  { id: "buying", label: "Buying", names: ["variant-selector", "quantity-stepper", "add-to-cart-button", "buy-now-button", "stock-indicator", "size-guide", "delivery-estimate", "bundle-builder", "sticky-buy-bar", "wishlist-toggle", "liquid-add-to-cart", "liquid-stepper", "wishlist-burst"] },
  { id: "cart", label: "Cart", names: ["cart-page", "cart-drawer", "cart-toast", "line-item", "order-summary", "promo-code-input"] },
  { id: "checkout", label: "Checkout", names: ["payment-method-selector", "shipping-method-selector", "checkout-steps", "address-form", "express-checkout-buttons", "order-review-block", "slide-to-confirm", "liquid-switch"] },
  { id: "discovery", label: "Discovery", names: ["filter-panel", "price-range-slider", "search-bar", "sort-dropdown", "category-card", "store-nav", "breadcrumbs", "pagination-load-more", "glass-nav", "hero-carousel", "swipe-stack"] },
  { id: "orders", label: "Orders", names: ["order-tracking-timeline", "order-confirmation", "order-celebration", "order-history-item"] },
  { id: "trust", label: "Trust", names: ["shipping-progress-bar", "sale-countdown", "trust-badges", "announcement-bar", "liquid-shipping-bar", "brand-marquee"] },
];

const ORDER = GROUPS.flatMap((g) => g.names);

export function groupOf(name: string): string {
  return GROUPS.find((g) => g.names.includes(name))?.id ?? "more";
}

/** Inventory order; unknown names go last, alphabetically. */
export function byInventoryOrder(a: string, b: string): number {
  const ia = ORDER.indexOf(a);
  const ib = ORDER.indexOf(b);
  if (ia === -1 && ib === -1) return a.localeCompare(b);
  if (ia === -1) return 1;
  if (ib === -1) return -1;
  return ia - ib;
}

/** The home page wall. 12 fills both the 2- and 3-column grid. */
export const FEATURED = [
  "shop-the-look",
  "variant-selector",
  "bundle-builder",
  "depth-carousel",
  "image-compare",
  "payment-method-selector",
  "order-tracking-timeline",
  "slide-to-confirm",
  "product-card",
  "cart-page",
  "swipe-stack",
  "liquid-add-to-cart",
];
