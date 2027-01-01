/**
 * Shared checkout data + cost math so the cart, checkout, and confirmation
 * pages always agree on totals.
 */

import type { CostBreakdown, Money, ShippingMethod } from "@shopcn/types";
import { usd } from "./cart";

/** Counted after discounts, the same in the cart and at checkout. */
export const FREE_SHIPPING_THRESHOLD = 7500;
const TAX_RATE = 0.08;

const shippingMethods: ShippingMethod[] = [
  { id: "standard", label: "Standard", price: usd(600), estimatedDelivery: "4–6 business days", description: "Carbon-neutral" },
  { id: "express", label: "Express", price: usd(1500), estimatedDelivery: "1–2 business days" },
  { id: "pickup", label: "Store pickup", price: usd(0), estimatedDelivery: "Ready in 2 hours", description: "Field Supply, 12 Marina Walk" },
];

/** The methods at the price this cart would really pay. */
export function shippingMethodsFor(afterDiscounts: Money): ShippingMethod[] {
  if (afterDiscounts.amount < FREE_SHIPPING_THRESHOLD) return shippingMethods;
  return shippingMethods.map((method) => ({ ...method, price: usd(0) }));
}

export function shippingMethodFor(afterDiscounts: Money, id: string | null): ShippingMethod | undefined {
  return shippingMethodsFor(afterDiscounts).find((m) => m.id === id);
}

/**
 * Builds the full breakdown from the cart's subtotal/discounts plus a chosen
 * shipping method. Shipping and tax stay ABSENT (not zero) until known, so the
 * order-summary shows "calculated at checkout" honestly.
 */
export function buildCost(
  subtotal: Money,
  discounts: CostBreakdown["discounts"],
  shippingId: string | null
): CostBreakdown {
  const discountAmount = (discounts ?? []).reduce((s, d) => s + d.amount.amount, 0);
  const taxable = subtotal.amount - discountAmount;
  const method = shippingMethodFor(usd(taxable), shippingId);

  if (!method) {
    return { subtotal, discounts, total: usd(taxable) };
  }

  const tax = Math.round(taxable * TAX_RATE);
  return {
    subtotal,
    discounts,
    shipping: method.price,
    tax: usd(tax),
    total: usd(taxable + method.price.amount + tax),
  };
}
