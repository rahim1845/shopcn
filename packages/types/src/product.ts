/**
 * Product catalog types consumed by product display, buying, and
 * discovery components.
 */

import type { Price, PriceRange } from "./money";

/** A displayable image. `alt` is required — empty string means decorative. */
export interface Image {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

/**
 * A purchasable option axis, e.g. { name: "Color", values: ["Black", "Sand"] }.
 * The order of `values` is the display order.
 */
export interface ProductOption {
  name: string;
  values: string[];
}

/** One chosen value on an option axis, e.g. { name: "Size", value: "M" }. */
export interface SelectedOption {
  name: string;
  value: string;
}

/**
 * Availability granularity for stock-indicator and variant-selector.
 * `availableForSale` on Variant is the hard gate; this enum adds nuance
 * (urgency, backorder/preorder messaging) when the data source provides it.
 */
export type StockStatus =
  | "in_stock"
  | "low_stock"
  | "out_of_stock"
  | "backorder"
  | "preorder";

/**
 * A concrete purchasable combination of option values.
 * Components must never hide unavailable variants — disable with explanation
 * (see variant-selector context.json when it lands).
 */
export interface Variant {
  id: string;
  /** Display title, typically the joined option values: "Black / M". */
  title: string;
  sku?: string;
  price: Price;
  /** The option values this variant represents, one per option axis. */
  selectedOptions: SelectedOption[];
  /** Hard purchasability gate. */
  availableForSale: boolean;
  stockStatus?: StockStatus;
  /** Remaining sellable units, when the platform exposes it. */
  quantityAvailable?: number;
  /** Variant-specific image (e.g. the garment in the selected color). */
  image?: Image;
}

/** Aggregate review data for rating-stars / product-card. */
export interface ProductRating {
  /** Mean rating on a 0–5 scale. */
  average: number;
  /** Number of ratings the average is based on. */
  count: number;
}

export interface Product {
  id: string;
  title: string;
  /** URL-safe slug used for links and lookups. */
  handle: string;
  /** Plain text or sanitized HTML — components render it inert by default. */
  description?: string;
  images: Image[];
  /** Option axes in display order. Empty for single-variant products. */
  options: ProductOption[];
  /** All purchasable combinations. At least one, even for simple products. */
  variants: Variant[];
  priceRange: PriceRange;
  /** Image used by product-card / product-grid; defaults to images[0]. */
  featuredImage?: Image;
  /** Brand or manufacturer, for display and filtering. */
  vendor?: string;
  tags?: string[];
  rating?: ProductRating;
}
