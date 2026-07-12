/**
 * @shopcn/types — data-agnostic commerce type contracts.
 *
 * Every shopcn component consumes these interfaces and nothing
 * platform-specific; adapters map Shopify/Medusa/anything payloads into
 * these shapes at the boundary (out of scope for v1). All types are plain,
 * JSON-serializable data — safe across RSC boundaries and registry payloads.
 */

export type { CurrencyCode, Money, Price, PriceRange } from "./money";
export type {
  Image,
  Product,
  ProductOption,
  ProductRating,
  SelectedOption,
  StockStatus,
  Variant,
} from "./product";
export type { Cart, CostBreakdown, Discount, LineItem } from "./cart";
export type { Address } from "./address";
export type {
  FulfillmentEvent,
  Order,
  OrderStatus,
  ShippingMethod,
} from "./order";
