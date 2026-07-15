/**
 * Shared checkout data + cost math so the cart, checkout, and confirmation
 * pages always agree on totals.
 */

import type { CostBreakdown, Money, ShippingMethod } from "@shopcn/types";

const usd = (amount: number): Money => ({ amount, currencyCode: "USD" });
const FREE_SHIPPING_THRESHOLD = 7500;
const TAX_RATE = 0.08;

export const shippingMethods: ShippingMethod[] = [
  { id: "standard", label: "Standard", price: usd(0), estimatedDelivery: "4–6 business days", description: "Carbon-neutral" },
  { id: "express", label: "Express", price: usd(1500), estimatedDelivery: "1–2 business days" },
  { id: "pickup", label: "Store pickup", price: usd(0), estimatedDelivery: "Ready in 2 hours", description: "Field Supply, 12 Marina Walk" },
];

export function shippingMethodById(id: string | null): ShippingMethod | undefined {
  return shippingMethods.find((m) => m.id === id);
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
  const method = shippingMethodById(shippingId);
  const taxable = subtotal.amount - discountAmount;

  if (!method) {
    return { subtotal, discounts, total: usd(taxable) };
  }

  // Free shipping unlocked over the threshold, regardless of method base price.
  const shippingAmount = taxable >= FREE_SHIPPING_THRESHOLD ? 0 : method.price.amount;
  const tax = Math.round(taxable * TAX_RATE);
  return {
    subtotal,
    discounts,
    shipping: usd(shippingAmount),
    tax: usd(tax),
    total: usd(taxable + shippingAmount + tax),
  };
}
