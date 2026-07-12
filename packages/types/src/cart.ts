/**
 * Cart types consumed by cart-drawer, cart-page, line-item, order-summary,
 * promo-code-input, and shipping-progress-bar.
 */

import type { Money } from "./money";
import type { Image, SelectedOption } from "./product";

/**
 * One product/variant entry in a cart or order. Denormalized (title, image,
 * prices copied in) so cart UIs render without fetching the catalog.
 */
export interface LineItem {
  /** Identity of the line itself (not the variant) — stable across quantity changes. */
  id: string;
  productId: string;
  variantId: string;
  title: string;
  /** e.g. "Black / M". Omit for single-variant products. */
  variantTitle?: string;
  selectedOptions?: SelectedOption[];
  image?: Image;
  quantity: number;
  /** Price per unit at the time it was added. */
  unitPrice: Money;
  /** Pre-discount unit price, when the item is on sale. */
  compareAtUnitPrice?: Money;
  /** unitPrice × quantity minus line-level discounts. */
  lineTotal: Money;
}

/** An applied discount, for order-summary and promo-code-input feedback. */
export interface Discount {
  /** The promo code that produced it, when code-based. */
  code?: string;
  /** Human-readable label, e.g. "Summer sale −10%". */
  label: string;
  /** Positive amount that was subtracted. */
  amount: Money;
}

/**
 * Cost breakdown shared by carts and orders. Optional fields mean
 * "not yet calculated" — components must show a pending state ("Calculated
 * at checkout"), never zero, when a field is absent.
 */
export interface CostBreakdown {
  subtotal: Money;
  discounts?: Discount[];
  shipping?: Money;
  tax?: Money;
  total: Money;
}

export interface Cart {
  /** Absent for a fresh, never-persisted cart. */
  id?: string;
  lines: LineItem[];
  /** Sum of line quantities — badge count for store-nav / cart-drawer trigger. */
  totalQuantity: number;
  cost: CostBreakdown;
  /** Customer note to the merchant, when supported. */
  note?: string;
}
