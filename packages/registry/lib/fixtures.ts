/**
 * Shared demo/test fixtures. Deliberately exercise the awkward cases the
 * research files call out: sale pricing, partial availability, a fully
 * out-of-stock value, long names, zero reviews.
 */

import type { Money, Product } from "@/lib/commerce-types";

export const usd = (amount: number): Money => ({ amount, currencyCode: "USD" });

/** Two axes (Color × Size); "Sand / L" OOS; every "Clay" variant OOS. */
export const tee: Product = {
  id: "prod_tee",
  title: "Heavyweight Organic Tee",
  handle: "heavyweight-organic-tee",
  description: "Boxy fit, 240gsm organic cotton.",
  images: [
    { src: "/img/tee.webp", alt: "Black heavyweight tee, front view" },
    { src: "/img/tee-sand.webp", alt: "Sand heavyweight tee, front view" },
  ],
  options: [
    { name: "Color", values: ["Black", "Sand", "Clay"] },
    { name: "Size", values: ["S", "M", "L"] },
  ],
  variants: [
    { id: "v_black_s", title: "Black / S", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Black" }, { name: "Size", value: "S" }], availableForSale: true },
    { id: "v_black_m", title: "Black / M", price: { current: usd(3500), compareAt: usd(4500) }, selectedOptions: [{ name: "Color", value: "Black" }, { name: "Size", value: "M" }], availableForSale: true, stockStatus: "low_stock", quantityAvailable: 3 },
    { id: "v_black_l", title: "Black / L", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Black" }, { name: "Size", value: "L" }], availableForSale: true },
    { id: "v_sand_s", title: "Sand / S", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Sand" }, { name: "Size", value: "S" }], availableForSale: true },
    { id: "v_sand_m", title: "Sand / M", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Sand" }, { name: "Size", value: "M" }], availableForSale: true },
    { id: "v_sand_l", title: "Sand / L", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Sand" }, { name: "Size", value: "L" }], availableForSale: false, stockStatus: "out_of_stock" },
    { id: "v_clay_s", title: "Clay / S", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Clay" }, { name: "Size", value: "S" }], availableForSale: false, stockStatus: "out_of_stock" },
    { id: "v_clay_m", title: "Clay / M", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Clay" }, { name: "Size", value: "M" }], availableForSale: false, stockStatus: "out_of_stock" },
    { id: "v_clay_l", title: "Clay / L", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Clay" }, { name: "Size", value: "L" }], availableForSale: false, stockStatus: "out_of_stock" },
  ],
  priceRange: { min: usd(3500), max: usd(3500) },
  rating: { average: 4.6, count: 128 },
  vendor: "Field Supply",
  tags: ["organic", "tee"],
};

export const teeSwatches: Record<string, string> = {
  Black: "#1a1a1a",
  Sand: "#d6c7a1",
  Clay: "#b66a50",
};

/** Single axis, all available. */
export const mug: Product = {
  id: "prod_mug",
  title: "Stoneware Mug with an Unreasonably Long Product Name for Testing Wrap Behavior",
  handle: "stoneware-mug",
  images: [{ src: "/img/mug.webp", alt: "Stoneware mug" }],
  options: [{ name: "Size", values: ["250ml", "350ml"] }],
  variants: [
    { id: "v_mug_250", title: "250ml", price: { current: usd(1800) }, selectedOptions: [{ name: "Size", value: "250ml" }], availableForSale: true },
    { id: "v_mug_350", title: "350ml", price: { current: usd(2200) }, selectedOptions: [{ name: "Size", value: "350ml" }], availableForSale: true },
  ],
  priceRange: { min: usd(1800), max: usd(2200) },
  rating: { average: 0, count: 0 },
};

/** No option axes — variant-selector must render nothing for this. */
export const giftCard: Product = {
  id: "prod_gift",
  title: "Gift Card",
  handle: "gift-card",
  images: [{ src: "/img/gift.webp", alt: "Gift card" }],
  options: [],
  variants: [
    { id: "v_gift", title: "Default", price: { current: usd(5000) }, selectedOptions: [], availableForSale: true },
  ],
  priceRange: { min: usd(5000), max: usd(5000) },
};

function simple(id: string, title: string, handle: string, amount: number, alt: string, extra: Partial<Product> = {}): Product {
  return {
    id: `prod_${id}`,
    title,
    handle,
    images: [{ src: `/img/${id}.webp`, alt }],
    options: [],
    variants: [
      { id: `v_${id}`, title: "Default", price: { current: usd(amount) }, selectedOptions: [], availableForSale: true },
    ],
    priceRange: { min: usd(amount), max: usd(amount) },
    ...extra,
  };
}

export const tote = simple("tote", "Waxed Canvas Tote", "waxed-canvas-tote", 7800, "Waxed canvas tote bag", { rating: { average: 4.8, count: 61 } });
export const cap = simple("cap", "Six-Panel Cap", "six-panel-cap", 2800, "Six-panel cotton cap");
export const bottle = simple("bottle", "Steel Bottle", "steel-bottle", 3200, "Insulated steel bottle", { rating: { average: 4.4, count: 209 } });
export const socks = simple("socks", "Merino Socks", "merino-socks", 1600, "Pair of merino socks");
