/**
 * The judgment fixture — identical data fed to BOTH comparison builds
 * (kill criterion 2, brief §8). Same shape both agents were given.
 * Awkward cases on purpose: Clay fully OOS, Sand/L OOS, Moss/M on sale.
 */

export const comparisonProduct = {
  id: "prod_tee",
  title: "Heavyweight Organic Tee",
  description: "Boxy fit, 240gsm organic cotton. Garment-dyed in small batches.",
  images: [{ src: "/img/tee.webp", alt: "Heavyweight organic tee" }],
  options: [
    { name: "Color", values: ["Moss", "Sand", "Clay"] },
    { name: "Size", values: ["S", "M", "L"] },
  ],
  variants: [
    { id: "v_moss_s", title: "Moss / S", price: { current: { amount: 3500, currencyCode: "USD" } }, selectedOptions: [{ name: "Color", value: "Moss" }, { name: "Size", value: "S" }], availableForSale: true },
    { id: "v_moss_m", title: "Moss / M", price: { current: { amount: 3500, currencyCode: "USD" }, compareAt: { amount: 4500, currencyCode: "USD" } }, selectedOptions: [{ name: "Color", value: "Moss" }, { name: "Size", value: "M" }], availableForSale: true },
    { id: "v_moss_l", title: "Moss / L", price: { current: { amount: 3500, currencyCode: "USD" } }, selectedOptions: [{ name: "Color", value: "Moss" }, { name: "Size", value: "L" }], availableForSale: true },
    { id: "v_sand_s", title: "Sand / S", price: { current: { amount: 3500, currencyCode: "USD" } }, selectedOptions: [{ name: "Color", value: "Sand" }, { name: "Size", value: "S" }], availableForSale: true },
    { id: "v_sand_m", title: "Sand / M", price: { current: { amount: 3500, currencyCode: "USD" } }, selectedOptions: [{ name: "Color", value: "Sand" }, { name: "Size", value: "M" }], availableForSale: true },
    { id: "v_sand_l", title: "Sand / L", price: { current: { amount: 3500, currencyCode: "USD" } }, selectedOptions: [{ name: "Color", value: "Sand" }, { name: "Size", value: "L" }], availableForSale: false },
    { id: "v_clay_s", title: "Clay / S", price: { current: { amount: 3500, currencyCode: "USD" } }, selectedOptions: [{ name: "Color", value: "Clay" }, { name: "Size", value: "S" }], availableForSale: false },
    { id: "v_clay_m", title: "Clay / M", price: { current: { amount: 3500, currencyCode: "USD" } }, selectedOptions: [{ name: "Color", value: "Clay" }, { name: "Size", value: "M" }], availableForSale: false },
    { id: "v_clay_l", title: "Clay / L", price: { current: { amount: 3500, currencyCode: "USD" } }, selectedOptions: [{ name: "Color", value: "Clay" }, { name: "Size", value: "L" }], availableForSale: false },
  ],
};
