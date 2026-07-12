import { describe, expect, expectTypeOf, it } from "vitest";
import type {
  Address,
  Cart,
  LineItem,
  Money,
  Order,
  Price,
  Product,
  StockStatus,
  Variant,
} from "./index";

/**
 * Fixtures double as compile-time contract tests via `satisfies`: if a type
 * loses a field or changes shape, `pnpm typecheck` fails here before any
 * component notices.
 */

const usd = (amount: number): Money => ({ amount, currencyCode: "USD" });

const tee = {
  id: "prod_1",
  title: "Heavyweight Tee",
  handle: "heavyweight-tee",
  images: [{ src: "/tee-black.jpg", alt: "Black heavyweight tee, front" }],
  options: [
    { name: "Color", values: ["Black", "Sand"] },
    { name: "Size", values: ["S", "M", "L"] },
  ],
  variants: [
    {
      id: "var_1",
      title: "Black / M",
      price: { current: usd(3500), compareAt: usd(4500) },
      selectedOptions: [
        { name: "Color", value: "Black" },
        { name: "Size", value: "M" },
      ],
      availableForSale: true,
      stockStatus: "low_stock",
      quantityAvailable: 3,
    },
    {
      id: "var_2",
      title: "Sand / M",
      price: { current: usd(3500) },
      selectedOptions: [
        { name: "Color", value: "Sand" },
        { name: "Size", value: "M" },
      ],
      availableForSale: false,
      stockStatus: "out_of_stock",
    },
  ],
  priceRange: { min: usd(3500), max: usd(3500) },
  rating: { average: 4.6, count: 128 },
} satisfies Product;

const line = {
  id: "line_1",
  productId: tee.id,
  variantId: "var_1",
  title: tee.title,
  variantTitle: "Black / M",
  quantity: 2,
  unitPrice: usd(3500),
  compareAtUnitPrice: usd(4500),
  lineTotal: usd(7000),
} satisfies LineItem;

const cart = {
  id: "cart_1",
  lines: [line],
  totalQuantity: 2,
  cost: {
    subtotal: usd(7000),
    discounts: [{ code: "SUMMER10", label: "Summer sale −10%", amount: usd(700) }],
    total: usd(6300),
    // shipping and tax intentionally absent: "not yet calculated"
  },
} satisfies Cart;

const shippingAddress = {
  name: "Rahim Rangrez",
  line1: "12 Marina Walk",
  city: "Dubai",
  countryCode: "AE",
  // no region/postalCode — valid in many countries
} satisfies Address;

const order = {
  id: "order_1",
  orderNumber: "#1042",
  createdAt: "2026-07-10T14:32:00Z",
  status: "shipped",
  lines: [line],
  cost: { subtotal: usd(7000), shipping: usd(500), tax: usd(350), total: usd(7850) },
  shippingAddress,
  shippingMethod: {
    id: "ship_std",
    label: "Standard",
    price: usd(500),
    estimatedDelivery: "2-4 business days",
  },
  events: [
    { status: "processing", label: "Order confirmed", timestamp: "2026-07-10T14:32:05Z" },
    { status: "shipped", label: "Package left the warehouse", timestamp: "2026-07-11T09:10:00Z" },
  ],
} satisfies Order;

describe("@shopcn/types contracts", () => {
  it("Money is integer minor units + ISO currency code", () => {
    expectTypeOf<Money>().toEqualTypeOf<{ amount: number; currencyCode: string }>();
    expect(Number.isInteger(line.unitPrice.amount)).toBe(true);
  });

  it("Price allows current-only and compareAt sale shapes", () => {
    expectTypeOf<Price["current"]>().toEqualTypeOf<Money>();
    expectTypeOf<Price["compareAt"]>().toEqualTypeOf<Money | undefined>();
    const sale = tee.variants[0]!.price;
    expect(sale.compareAt!.amount).toBeGreaterThan(sale.current.amount);
  });

  it("Variant availability is a hard boolean with optional granularity", () => {
    expectTypeOf<Variant["availableForSale"]>().toEqualTypeOf<boolean>();
    expectTypeOf<Variant["stockStatus"]>().toEqualTypeOf<StockStatus | undefined>();
    // unavailable variants stay in the list (disable, don't hide)
    expect(tee.variants.some((v) => !v.availableForSale)).toBe(true);
  });

  it("Product exposes option axes separately from concrete variants", () => {
    expect(tee.options).toHaveLength(2);
    for (const variant of tee.variants) {
      expect(variant.selectedOptions).toHaveLength(tee.options.length);
    }
  });

  it("Cart cost distinguishes 'absent = not yet calculated' from zero", () => {
    expectTypeOf<Cart["cost"]["shipping"]>().toEqualTypeOf<Money | undefined>();
    const widened: Cart = cart;
    expect(widened.cost.shipping).toBeUndefined();
    expect(cart.cost.total.amount).toBe(
      cart.cost.subtotal.amount - cart.cost.discounts[0]!.amount.amount
    );
  });

  it("Address requires only what every country has", () => {
    expectTypeOf<Address["countryCode"]>().toEqualTypeOf<string>();
    expectTypeOf<Address["postalCode"]>().toEqualTypeOf<string | undefined>();
    expect(shippingAddress.countryCode).toHaveLength(2);
  });

  it("Order timestamps are ISO 8601 strings and events are chronological", () => {
    expectTypeOf<Order["createdAt"]>().toEqualTypeOf<string>();
    expect(new Date(order.createdAt).getTime()).not.toBeNaN();
    const times = order.events!.map((e) => new Date(e.timestamp).getTime());
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });

  it("everything is JSON-serializable (survives a round-trip)", () => {
    for (const value of [tee, cart, order, shippingAddress]) {
      expect(JSON.parse(JSON.stringify(value))).toEqual(value);
    }
  });
});
