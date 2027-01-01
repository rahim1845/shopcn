/**
 * Cart rules with no React in them: how a line is built, how a saved cart is
 * read back, and what Undo puts back. Browser storage can hold anything (an
 * old version, an edited price), so only ids, quantities and the promo code
 * are taken from it. Everything else comes from the catalog again.
 */

import type { LineItem, Money, Order, Variant } from "@shopcn/types";
import { products } from "./catalog";
import type { DemoProduct } from "./catalog";

export const usd = (amount: number): Money => ({ amount, currencyCode: "USD" });

export interface AppliedPromo {
  code: string;
  label: string;
  /** fraction, e.g. 0.1 for 10% off subtotal */
  rate: number;
}

const PROMOS: AppliedPromo[] = [
  { code: "SUMMER10", label: "Summer sale", rate: 0.1 },
  { code: "FIELD15", label: "Welcome offer", rate: 0.15 },
];

export function promoByCode(code: unknown): AppliedPromo | null {
  if (typeof code !== "string") return null;
  return PROMOS.find((promo) => promo.code === code.trim().toUpperCase()) ?? null;
}

export function lineFromVariant(product: DemoProduct, variant: Variant, quantity: number): LineItem {
  const line: LineItem = {
    id: `line_${variant.id}`,
    productId: product.id,
    variantId: variant.id,
    title: product.title,
    variantTitle: variant.selectedOptions.length > 0 ? variant.title : undefined,
    selectedOptions: variant.selectedOptions,
    image: variant.image ?? product.featuredImage ?? product.images[0],
    quantity: 1,
    unitPrice: variant.price.current,
    compareAtUnitPrice: variant.price.compareAt,
    lineTotal: variant.price.current,
  };
  return withQuantity(line, quantity);
}

function findVariant(variantId: unknown): { product: DemoProduct; variant: Variant } | null {
  for (const product of products) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (variant) return { product, variant };
  }
  return null;
}

/** Same line with another quantity, never more than there is in stock. */
export function withQuantity(line: LineItem, wanted: number): LineItem {
  const stock = findVariant(line.variantId)?.variant.quantityAvailable ?? Infinity;
  const quantity = Math.max(1, Math.min(wanted, stock));
  return { ...line, quantity, lineTotal: usd(line.unitPrice.amount * quantity) };
}

/** Takes back one add: the line returns to what it was, other lines stay as they are. */
export function undoLine(lines: LineItem[], variantId: string, before: LineItem | undefined): LineItem[] {
  return before
    ? lines.map((line) => (line.variantId === variantId ? before : line))
    : lines.filter((line) => line.variantId !== variantId);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function parse(raw: string | null): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(raw ?? "{}");
    return isRecord(value) ? value : {};
  } catch {
    return {};
  }
}

export interface SavedCart {
  lines: LineItem[];
  promo: AppliedPromo | null;
  savedIds: string[];
}

export function readSavedCart(raw: string | null): SavedCart {
  const saved = parse(raw);
  const lines = new Map<string, LineItem>();
  for (const line of Array.isArray(saved.lines) ? saved.lines : []) {
    if (!isRecord(line) || !Number.isSafeInteger(line.quantity) || (line.quantity as number) < 1) continue;
    const found = findVariant(line.variantId);
    if (!found?.variant.availableForSale) continue;
    lines.set(found.variant.id, lineFromVariant(found.product, found.variant, line.quantity as number));
  }
  const savedIds = Array.isArray(saved.savedIds) ? saved.savedIds : [];
  return {
    lines: [...lines.values()],
    promo: isRecord(saved.promo) ? promoByCode(saved.promo.code) : null,
    savedIds: products.filter((product) => savedIds.includes(product.id)).map((product) => product.id),
  };
}

const isMoney = (value: unknown) =>
  isRecord(value) && typeof value.amount === "number" && typeof value.currencyCode === "string";

/** The last order, or null when what was saved can't be shown as one. */
export function readSavedOrder(raw: string | null): { order: Order; email: string } | null {
  const { order, email } = parse(raw);
  if (!isRecord(order) || typeof email !== "string") return null;
  const { cost, lines, events } = order;
  const usable =
    typeof order.orderNumber === "string" &&
    typeof order.createdAt === "string" &&
    isRecord(cost) &&
    isMoney(cost.subtotal) &&
    isMoney(cost.total) &&
    Array.isArray(lines) &&
    lines.every(
      (line) =>
        isRecord(line) && typeof line.title === "string" && isMoney(line.unitPrice) && isMoney(line.lineTotal)
    ) &&
    Array.isArray(events) &&
    events.every((event) => isRecord(event) && typeof event.label === "string" && typeof event.timestamp === "string");
  return usable ? { order: order as unknown as Order, email } : null;
}
