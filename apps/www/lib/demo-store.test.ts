import { describe, expect, it } from "vitest";
import { lineFromVariant, promoByCode, readSavedCart, readSavedOrder, undoLine, usd } from "../app/demo/lib/cart";
import { products } from "../app/demo/lib/catalog";
import { buildCost, shippingMethodFor, shippingMethodsFor } from "../app/demo/lib/checkout";

const buyable = products.flatMap((product) =>
  product.variants.filter((v) => v.availableForSale).map((variant) => ({ product, variant }))
);
const first = buyable[0]!;
const second = buyable.find((b) => b.product.id !== first.product.id)!;
const discount = (amount: number) => [{ code: "X", label: "X", amount: usd(amount) }];

describe("shipping cost", () => {
  it("standard is $6 under $75, as the help page says", () => {
    expect(buildCost(usd(7499), undefined, "standard").shipping).toEqual(usd(600));
    expect(buildCost(usd(7500), undefined, "standard").shipping).toEqual(usd(0));
  });

  it("the threshold counts the amount after discounts", () => {
    expect(buildCost(usd(8000), discount(800), "standard").shipping).toEqual(usd(600));
  });

  it("every method is listed at the price that is then charged", () => {
    for (const amount of [1000, 7499, 7500, 20000]) {
      for (const method of shippingMethodsFor(usd(amount))) {
        const cost = buildCost(usd(amount), undefined, method.id);
        expect(cost.shipping).toEqual(method.price);
        expect(cost.total.amount).toBe(amount + cost.shipping!.amount + cost.tax!.amount);
      }
    }
  });

  it("stays unknown until a method is chosen", () => {
    const cost = buildCost(usd(1000), undefined, null);
    expect(cost.shipping).toBeUndefined();
    expect(shippingMethodFor(usd(1000), "drone")).toBeUndefined();
  });
});

describe("reading back a saved cart", () => {
  it("survives a round trip", () => {
    const lines = [lineFromVariant(first.product, first.variant, 1)];
    const saved = JSON.stringify({ lines, promo: promoByCode("summer10"), savedIds: [first.product.id] });
    expect(readSavedCart(saved)).toEqual({ lines, promo: promoByCode("SUMMER10"), savedIds: [first.product.id] });
  });

  it("takes prices and discounts from the shop, not from storage", () => {
    const line = { ...lineFromVariant(first.product, first.variant, 1), unitPrice: usd(1) };
    const cart = readSavedCart(JSON.stringify({ lines: [line], promo: { code: "SUMMER10", label: "x", rate: 1 } }));
    expect(cart.lines[0]!.unitPrice).toEqual(first.variant.price.current);
    expect(cart.promo!.rate).toBe(0.1);
  });

  it.each([
    null,
    "",
    "{",
    "null",
    "[]",
    '"text"',
    '{"lines":"x","savedIds":5,"promo":"SUMMER10"}',
    '{"lines":[null,1,{}],"savedIds":[null,"gone"],"promo":{"code":"constructor"}}',
  ])("%j gives an empty cart", (raw) => {
    expect(readSavedCart(raw)).toEqual({ lines: [], promo: null, savedIds: [] });
  });

  it("drops lines with an impossible quantity or an unknown product", () => {
    const line = lineFromVariant(first.product, first.variant, 1);
    const lines = [{ ...line, quantity: -2 }, { ...line, quantity: 1.5 }, { ...line, variantId: "gone" }];
    expect(readSavedCart(JSON.stringify({ lines })).lines).toEqual([]);
  });
});

describe("reading back a saved order", () => {
  const order = {
    id: "o1",
    orderNumber: "#FS1",
    createdAt: "2027-01-01T00:00:00Z",
    status: "processing",
    lines: [lineFromVariant(first.product, first.variant, 1)],
    cost: buildCost(usd(1000), undefined, "standard"),
    events: [{ status: "processing", label: "Order confirmed", timestamp: "2027-01-01T00:00:00Z" }],
  };

  it("survives a round trip", () => {
    const saved = JSON.parse(JSON.stringify({ order, email: "" }));
    expect(readSavedOrder(JSON.stringify(saved))).toEqual(saved);
  });

  it("is refused when a page could not show it", () => {
    for (const broken of [{}, { ...order, cost: null }, { ...order, lines: [{}] }, { ...order, events: "x" }]) {
      expect(readSavedOrder(JSON.stringify({ order: broken, email: "a@b.co" }))).toBeNull();
    }
    expect(readSavedOrder(null)).toBeNull();
  });
});

describe("undoing an add", () => {
  const a = lineFromVariant(first.product, first.variant, 1);
  const b = lineFromVariant(second.product, second.variant, 1);

  it("removes only the line that was added", () => {
    expect(undoLine([a, b], b.variantId, undefined)).toEqual([a]);
  });

  it("puts the earlier quantity back and keeps later changes to other lines", () => {
    const changed = { ...a, quantity: 4 };
    expect(undoLine([changed, { ...b, quantity: 2 }], b.variantId, b)).toEqual([changed, b]);
  });
});
