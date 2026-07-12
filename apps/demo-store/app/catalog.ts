/**
 * Field Supply demo catalog — fixture data shaped exactly like a platform
 * adapter would produce. Exercises the awkward cases: sale pricing, an OOS
 * combination, a fully-OOS value, price ranges, zero reviews.
 */

import type { Money, Product } from "@shopcn/types";

const usd = (amount: number): Money => ({ amount, currencyCode: "USD" });

export const featured: Product = {
  id: "prod_tee",
  title: "Heavyweight Organic Tee",
  handle: "heavyweight-organic-tee",
  description: "Boxy fit, 240gsm organic cotton. Garment-dyed in small batches.",
  images: [{ src: "/img/tee.svg", alt: "Heavyweight organic tee" }],
  options: [
    { name: "Color", values: ["Moss", "Sand", "Clay"] },
    { name: "Size", values: ["S", "M", "L"] },
  ],
  variants: [
    { id: "v_tee_moss_s", title: "Moss / S", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Moss" }, { name: "Size", value: "S" }], availableForSale: true },
    { id: "v_tee_moss_m", title: "Moss / M", price: { current: usd(3500), compareAt: usd(4500) }, selectedOptions: [{ name: "Color", value: "Moss" }, { name: "Size", value: "M" }], availableForSale: true, stockStatus: "low_stock", quantityAvailable: 3 },
    { id: "v_tee_moss_l", title: "Moss / L", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Moss" }, { name: "Size", value: "L" }], availableForSale: true },
    { id: "v_tee_sand_s", title: "Sand / S", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Sand" }, { name: "Size", value: "S" }], availableForSale: true },
    { id: "v_tee_sand_m", title: "Sand / M", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Sand" }, { name: "Size", value: "M" }], availableForSale: true },
    { id: "v_tee_sand_l", title: "Sand / L", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Sand" }, { name: "Size", value: "L" }], availableForSale: false, stockStatus: "out_of_stock" },
    { id: "v_tee_clay_s", title: "Clay / S", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Clay" }, { name: "Size", value: "S" }], availableForSale: false, stockStatus: "out_of_stock" },
    { id: "v_tee_clay_m", title: "Clay / M", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Clay" }, { name: "Size", value: "M" }], availableForSale: false, stockStatus: "out_of_stock" },
    { id: "v_tee_clay_l", title: "Clay / L", price: { current: usd(3500) }, selectedOptions: [{ name: "Color", value: "Clay" }, { name: "Size", value: "L" }], availableForSale: false, stockStatus: "out_of_stock" },
  ],
  priceRange: { min: usd(3500), max: usd(3500) },
  rating: { average: 4.6, count: 128 },
  vendor: "Field Supply",
};

export const featuredSwatches: Record<string, string> = {
  Moss: "#3f5a43",
  Sand: "#d6c7a1",
  Clay: "#b66a50",
};

function simple(
  id: string,
  title: string,
  handle: string,
  img: string,
  cents: number,
  extra?: Partial<Product>
): Product {
  return {
    id,
    title,
    handle,
    images: [{ src: img, alt: title }],
    options: [],
    variants: [
      {
        id: `${id}_default`,
        title: "Default",
        price: { current: usd(cents) },
        selectedOptions: [],
        availableForSale: true,
      },
    ],
    priceRange: { min: usd(cents), max: usd(cents) },
    vendor: "Field Supply",
    ...extra,
  };
}

export const catalog: Product[] = [
  featured,
  {
    ...simple("prod_mug", "Stoneware Mug", "stoneware-mug", "/img/mug.svg", 1800),
    options: [{ name: "Size", values: ["250ml", "350ml"] }],
    variants: [
      { id: "v_mug_250", title: "250ml", price: { current: usd(1800) }, selectedOptions: [{ name: "Size", value: "250ml" }], availableForSale: true },
      { id: "v_mug_350", title: "350ml", price: { current: usd(2200) }, selectedOptions: [{ name: "Size", value: "350ml" }], availableForSale: true },
    ],
    priceRange: { min: usd(1800), max: usd(2200) },
    rating: { average: 4.8, count: 42 },
  },
  simple("prod_bottle", "Trail Bottle", "trail-bottle", "/img/bottle.svg", 2800, {
    rating: { average: 4.2, count: 17 },
  }),
  simple("prod_cap", "Canvas Cap", "canvas-cap", "/img/cap.svg", 2400),
  simple("prod_tote", "Utility Tote", "utility-tote", "/img/tote.svg", 4200, {
    rating: { average: 4.9, count: 203 },
  }),
  {
    ...simple("prod_socks", "Trail Socks", "trail-socks", "/img/socks.svg", 1400),
    variants: [
      { id: "v_socks", title: "Default", price: { current: usd(1400) }, selectedOptions: [], availableForSale: false, stockStatus: "out_of_stock" },
    ],
  },
];
