/**
 * Order and fulfillment types consumed by checkout (shipping-method-selector,
 * order-review-block) and post-purchase components (order-confirmation,
 * order-tracking-timeline, order-history-item).
 *
 * All timestamps are ISO 8601 strings (JSON-serializable, timezone-explicit);
 * components own locale formatting.
 */

import type { Address } from "./address";
import type { CostBreakdown, LineItem } from "./cart";
import type { Money } from "./money";

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned"
  | "refunded";

/** A shipping option offered at checkout. */
export interface ShippingMethod {
  id: string;
  /** e.g. "Standard", "Express". */
  label: string;
  description?: string;
  price: Money;
  /**
   * Delivery promise as displayable text ("2–4 business days",
   * "Arrives Thu, Jul 16") — sources vary too much for a structured type.
   */
  estimatedDelivery?: string;
}

/** One step on the order-tracking-timeline, newest state last. */
export interface FulfillmentEvent {
  /** Machine-readable state this event moved the order into, when known. */
  status?: OrderStatus;
  /** Human-readable step, e.g. "Package left the warehouse". */
  label: string;
  /** ISO 8601. */
  timestamp: string;
  description?: string;
}

export interface Order {
  id: string;
  /** Customer-facing number, e.g. "#1042" — distinct from the internal id. */
  orderNumber: string;
  /** ISO 8601. */
  createdAt: string;
  status: OrderStatus;
  lines: LineItem[];
  cost: CostBreakdown;
  shippingAddress?: Address;
  billingAddress?: Address;
  shippingMethod?: ShippingMethod;
  /** Chronological fulfillment history for order-tracking-timeline. */
  events?: FulfillmentEvent[];
  trackingNumber?: string;
  trackingUrl?: string;
}
