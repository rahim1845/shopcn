"use client";

/**
 * Static map from component name → live demo (each demo ships its own state
 * switcher). Explicit imports keep bundling predictable; a component without
 * a demo entry fails the docs build review immediately.
 */

import type * as React from "react";
import AddToCartButtonDemo from "@/registry/add-to-cart-button/demo";
import AddressFormDemo from "@/registry/address-form/demo";
import AnnouncementBarDemo from "@/registry/announcement-bar/demo";
import BreadcrumbsDemo from "@/registry/breadcrumbs/demo";
import BuyNowButtonDemo from "@/registry/buy-now-button/demo";
import CartDrawerDemo from "@/registry/cart-drawer/demo";
import CartPageDemo from "@/registry/cart-page/demo";
import CheckoutStepsDemo from "@/registry/checkout-steps/demo";
import CategoryCardDemo from "@/registry/category-card/demo";
import ExpressCheckoutButtonsDemo from "@/registry/express-checkout-buttons/demo";
import FilterPanelDemo from "@/registry/filter-panel/demo";
import LineItemDemo from "@/registry/line-item/demo";
import OrderConfirmationDemo from "@/registry/order-confirmation/demo";
import OrderHistoryItemDemo from "@/registry/order-history-item/demo";
import OrderReviewBlockDemo from "@/registry/order-review-block/demo";
import OrderTrackingTimelineDemo from "@/registry/order-tracking-timeline/demo";
import PaginationLoadMoreDemo from "@/registry/pagination-load-more/demo";
import OrderSummaryDemo from "@/registry/order-summary/demo";
import PaymentMethodSelectorDemo from "@/registry/payment-method-selector/demo";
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
import SearchBarDemo from "@/registry/search-bar/demo";
import ShippingMethodSelectorDemo from "@/registry/shipping-method-selector/demo";
import ShippingProgressBarDemo from "@/registry/shipping-progress-bar/demo";
import SortDropdownDemo from "@/registry/sort-dropdown/demo";
import StoreNavDemo from "@/registry/store-nav/demo";
import TrustBadgesDemo from "@/registry/trust-badges/demo";
import StockIndicatorDemo from "@/registry/stock-indicator/demo";
import VariantSelectorDemo from "@/registry/variant-selector/demo";
import WishlistToggleDemo from "@/registry/wishlist-toggle/demo";

const DEMOS: Record<string, React.ComponentType> = {
  "add-to-cart-button": AddToCartButtonDemo,
  "address-form": AddressFormDemo,
  "announcement-bar": AnnouncementBarDemo,
  breadcrumbs: BreadcrumbsDemo,
  "category-card": CategoryCardDemo,
  "buy-now-button": BuyNowButtonDemo,
  "cart-drawer": CartDrawerDemo,
  "cart-page": CartPageDemo,
  "checkout-steps": CheckoutStepsDemo,
  "express-checkout-buttons": ExpressCheckoutButtonsDemo,
  "filter-panel": FilterPanelDemo,
  "line-item": LineItemDemo,
  "order-confirmation": OrderConfirmationDemo,
  "order-history-item": OrderHistoryItemDemo,
  "order-review-block": OrderReviewBlockDemo,
  "order-tracking-timeline": OrderTrackingTimelineDemo,
  "pagination-load-more": PaginationLoadMoreDemo,
  "order-summary": OrderSummaryDemo,
  "payment-method-selector": PaymentMethodSelectorDemo,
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
  "search-bar": SearchBarDemo,
  "shipping-method-selector": ShippingMethodSelectorDemo,
  "shipping-progress-bar": ShippingProgressBarDemo,
  "sort-dropdown": SortDropdownDemo,
  "store-nav": StoreNavDemo,
  "trust-badges": TrustBadgesDemo,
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
