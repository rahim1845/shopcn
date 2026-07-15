/**
 * Field Supply demo catalog — richer fixture data shaped exactly like a
 * platform adapter would produce. Drives a full multi-page storefront and
 * exercises the awkward cases the components are built for: sale pricing, an
 * out-of-stock variant combination, a fully-OOS product, price ranges, zero
 * reviews, single- and multi-variant products.
 */

import type { Money, Product } from "@shopcn/types";

const usd = (amount: number): Money => ({ amount, currencyCode: "USD" });
const img = (name: string, alt: string) => ({ src: `/img/demo/${name}.svg`, alt });

export interface Category {
  id: string;
  label: string;
  handle: string;
  image: { src: string; alt: string };
  blurb: string;
}

export interface Review {
  id: string;
  rating: number;
  title?: string;
  body: string;
  author: string;
  date: string;
  verified?: boolean;
}

/** A catalog product plus demo-only display metadata. */
export interface DemoProduct extends Product {
  categoryId: string;
  swatches?: Record<string, string>;
  details: { id: string; label: string; body: string }[];
  reviews: Review[];
  distribution?: Partial<Record<1 | 2 | 3 | 4 | 5, number>>;
  badge?: { intent: "neutral" | "sale" | "success" | "warning"; text: string };
}

export const categories: Category[] = [
  { id: "apparel", label: "Apparel", handle: "apparel", image: img("cat-apparel", "Apparel"), blurb: "Garment-dyed basics built to outlast the season." },
  { id: "drinkware", label: "Drinkware", handle: "drinkware", image: img("cat-drinkware", "Drinkware"), blurb: "Stoneware, steel, and enamel for camp and desk." },
  { id: "bags", label: "Bags", handle: "bags", image: img("cat-bags", "Bags"), blurb: "Waxed canvas carry, made to be repaired not replaced." },
  { id: "accessories", label: "Accessories", handle: "accessories", image: img("cat-accessories", "Accessories"), blurb: "The small stuff, considered." },
];

const shipDetail = {
  id: "shipping",
  label: "Shipping & Returns",
  body: "Free carbon-neutral shipping over $75. 30-day returns, no questions asked. Repairs offered at cost for the life of the product.",
};

function apparel(
  id: string,
  title: string,
  handle: string,
  imgName: string,
  altImg: string,
  cents: number,
  opts: {
    colors: [string, string][]; // [name, swatch]
    sizes: string[];
    compareAt?: number;
    lowStock?: string; // "Color / Size" that is low
    oosCombos?: string[]; // "Color / Size"
    oosColors?: string[]; // whole color OOS
    rating?: { average: number; count: number };
    material: string;
    reviews?: Review[];
    distribution?: DemoProduct["distribution"];
    badge?: DemoProduct["badge"];
  }
): DemoProduct {
  const variants = [];
  for (const [color] of opts.colors) {
    for (const size of opts.sizes) {
      const key = `${color} / ${size}`;
      const colorOos = opts.oosColors?.includes(color);
      const comboOos = opts.oosCombos?.includes(key);
      const available = !colorOos && !comboOos;
      const low = opts.lowStock === key;
      variants.push({
        id: `v_${id}_${color}_${size}`.toLowerCase().replace(/\s+/g, ""),
        title: key,
        sku: `${id}-${color}-${size}`.toUpperCase(),
        price: {
          current: usd(cents),
          compareAt: opts.compareAt ? usd(opts.compareAt) : undefined,
        },
        selectedOptions: [
          { name: "Color", value: color },
          { name: "Size", value: size },
        ],
        availableForSale: available,
        stockStatus: available ? (low ? ("low_stock" as const) : ("in_stock" as const)) : ("out_of_stock" as const),
        quantityAvailable: low ? 3 : available ? 40 : 0,
        image: img(imgName, `${title} in ${color}`),
      });
    }
  }
  return {
    id,
    title,
    handle,
    categoryId: "apparel",
    description: `${title}. ${opts.material}`,
    images: [img(imgName, altImg), img(`${imgName}-alt`, `${altImg}, alternate view`)].filter(
      (i, idx) => idx === 0 || imgName === "tee"
    ),
    options: [
      { name: "Color", values: opts.colors.map((c) => c[0]) },
      { name: "Size", values: opts.sizes },
    ],
    variants,
    priceRange: { min: usd(cents), max: usd(cents) },
    rating: opts.rating,
    vendor: "Field Supply",
    swatches: Object.fromEntries(opts.colors),
    badge: opts.badge,
    distribution: opts.distribution,
    details: [
      { id: "description", label: "Description", body: `${title}. ${opts.material} Garment-dyed in small batches so no two are exactly alike.` },
      { id: "materials", label: "Materials & Care", body: `${opts.material} Machine wash cold, hang dry. Do not tumble.` },
      shipDetail,
    ],
    reviews: opts.reviews ?? [],
  };
}

function simple(
  id: string,
  title: string,
  handle: string,
  categoryId: string,
  imgName: string,
  cents: number,
  opts: {
    material: string;
    sizes?: [string, number][]; // [label, cents]
    rating?: { average: number; count: number };
    oos?: boolean;
    compareAt?: number;
    reviews?: Review[];
    distribution?: DemoProduct["distribution"];
    badge?: DemoProduct["badge"];
  }
): DemoProduct {
  const hasSizes = opts.sizes && opts.sizes.length > 0;
  const variants = hasSizes
    ? opts.sizes!.map(([label, price]) => ({
        id: `v_${id}_${label}`.toLowerCase().replace(/\s+/g, ""),
        title: label,
        sku: `${id}-${label}`.toUpperCase(),
        price: { current: usd(price), compareAt: opts.compareAt ? usd(opts.compareAt) : undefined },
        selectedOptions: [{ name: "Size", value: label }],
        availableForSale: !opts.oos,
        stockStatus: opts.oos ? ("out_of_stock" as const) : ("in_stock" as const),
        quantityAvailable: opts.oos ? 0 : 25,
        image: img(imgName, title),
      }))
    : [
        {
          id: `v_${id}`,
          title: "Default",
          sku: id.toUpperCase(),
          price: { current: usd(cents), compareAt: opts.compareAt ? usd(opts.compareAt) : undefined },
          selectedOptions: [],
          availableForSale: !opts.oos,
          stockStatus: opts.oos ? ("out_of_stock" as const) : ("in_stock" as const),
          quantityAvailable: opts.oos ? 0 : 25,
          image: img(imgName, title),
        },
      ];
  const prices = variants.map((v) => v.price.current.amount);
  return {
    id,
    title,
    handle,
    categoryId,
    description: `${title}. ${opts.material}`,
    images: [img(imgName, title)],
    options: hasSizes ? [{ name: "Size", values: opts.sizes!.map((s) => s[0]) }] : [],
    variants,
    priceRange: { min: usd(Math.min(...prices)), max: usd(Math.max(...prices)) },
    rating: opts.rating,
    vendor: "Field Supply",
    badge: opts.badge,
    distribution: opts.distribution,
    details: [
      { id: "description", label: "Description", body: `${title}. ${opts.material}` },
      { id: "materials", label: "Materials & Care", body: opts.material },
      shipDetail,
    ],
    reviews: opts.reviews ?? [],
  };
}

const teeReviews: Review[] = [
  { id: "r1", rating: 5, title: "Perfect weight", body: "Heavy but breathable. Exactly as described, and the garment dye is gorgeous in person.", author: "Maya R.", date: "2026-06-20T10:00:00Z", verified: true },
  { id: "r2", rating: 4, title: "Great boxy fit", body: "Size down if you're between sizes — it runs generous, which I like.", author: "Ale P.", date: "2026-06-02T10:00:00Z", verified: true },
  { id: "r3", rating: 5, body: "Third one I've bought. They just get softer.", author: "Jonas K.", date: "2026-05-14T10:00:00Z", verified: true },
  { id: "r4", rating: 3, body: "Nice tee but the moss is darker than the photos.", author: "Sam T.", date: "2026-04-30T10:00:00Z" },
];

export const products: DemoProduct[] = [
  apparel("prod_tee", "Heavyweight Organic Tee", "heavyweight-organic-tee", "tee", "Heavyweight organic tee", 3500, {
    colors: [["Moss", "#3f5a43"], ["Sand", "#d6c7a1"], ["Clay", "#b66a50"]],
    sizes: ["S", "M", "L"],
    compareAt: 4500,
    lowStock: "Moss / M",
    oosCombos: ["Sand / L"],
    oosColors: ["Clay"],
    rating: { average: 4.6, count: 128 },
    material: "240gsm organic cotton, boxy fit.",
    reviews: teeReviews,
    distribution: { 5: 82, 4: 30, 3: 10, 2: 4, 1: 2 },
    badge: { intent: "sale", text: "Sale" },
  }),
  apparel("prod_baselayer", "Merino Base Layer", "merino-base-layer", "baselayer", "Merino base layer", 6800, {
    colors: [["Slate", "#41525c"], ["Charcoal", "#33393d"]],
    sizes: ["S", "M", "L", "XL"],
    rating: { average: 4.9, count: 64 },
    material: "17.5-micron merino wool, next-to-skin soft.",
    reviews: [{ id: "b1", rating: 5, title: "Worth every cent", body: "No stink after three days on trail. Regulates temp beautifully.", author: "Priya N.", date: "2026-06-11T10:00:00Z", verified: true }],
    distribution: { 5: 58, 4: 5, 3: 1 },
    badge: { intent: "success", text: "Bestseller" },
  }),
  apparel("prod_jacket", "Waxed Trucker Jacket", "waxed-trucker-jacket", "jacket", "Waxed trucker jacket", 14800, {
    colors: [["Field Tan", "#5a4632"], ["Olive", "#4a5335"]],
    sizes: ["S", "M", "L", "XL"],
    rating: { average: 4.7, count: 39 },
    material: "10oz waxed canvas, blanket-lined, ages beautifully.",
    reviews: [{ id: "j1", rating: 5, body: "Breaks in like an old friend. Re-waxed mine after a year and it's better than new.", author: "Dev A.", date: "2026-05-22T10:00:00Z", verified: true }],
    badge: { intent: "neutral", text: "New" },
  }),
  apparel("prod_flannel", "Camp Flannel", "camp-flannel", "flannel", "Camp flannel", 7200, {
    colors: [["Rust", "#7d4a3a"], ["Pine", "#33463a"]],
    sizes: ["S", "M", "L"],
    compareAt: 9000,
    rating: { average: 4.4, count: 51 },
    material: "Brushed organic cotton, midweight.",
    reviews: [{ id: "f1", rating: 4, body: "Cozy and well cut. Wish it came in tall sizes.", author: "Rae L.", date: "2026-06-01T10:00:00Z" }],
    badge: { intent: "sale", text: "20% off" },
  }),

  simple("prod_mug", "Stoneware Mug", "stoneware-mug", "drinkware", "mug", 1800, {
    material: "Reactive-glazed stoneware, dishwasher safe.",
    sizes: [["250ml", 1800], ["350ml", 2200]],
    rating: { average: 4.8, count: 42 },
    reviews: [{ id: "m1", rating: 5, body: "The glaze pools differently on every mug. Mine's a keeper.", author: "Tom B.", date: "2026-05-30T10:00:00Z", verified: true }],
    distribution: { 5: 36, 4: 5, 3: 1 },
  }),
  simple("prod_bottle", "Trail Bottle", "trail-bottle", "drinkware", "bottle", 2800, {
    material: "Insulated 18/8 steel, keeps cold 24h.",
    rating: { average: 4.2, count: 17 },
    reviews: [{ id: "tb1", rating: 4, body: "Keeps ice all day. The cap could seal tighter.", author: "Kai M.", date: "2026-04-18T10:00:00Z" }],
  }),
  simple("prod_tumbler", "Enamel Tumbler", "enamel-tumbler", "drinkware", "tumbler", 1600, {
    material: "Porcelain enamel over steel, camp classic.",
    rating: { average: 4.5, count: 28 },
    badge: { intent: "neutral", text: "New" },
  }),

  simple("prod_tote", "Utility Tote", "utility-tote", "bags", "tote", 4200, {
    material: "18oz waxed canvas, leather-reinforced base.",
    rating: { average: 4.9, count: 203 },
    reviews: [
      { id: "ut1", rating: 5, title: "Buy it for life", body: "Hauls groceries, laptop, gym kit. Two years in, zero wear.", author: "Nadia S.", date: "2026-06-15T10:00:00Z", verified: true },
      { id: "ut2", rating: 5, body: "Gorgeous and bombproof.", author: "Owen D.", date: "2026-05-09T10:00:00Z", verified: true },
    ],
    distribution: { 5: 180, 4: 18, 3: 3, 2: 1, 1: 1 },
    badge: { intent: "success", text: "Bestseller" },
  }),
  simple("prod_rucksack", "Rucksack 22L", "rucksack-22l", "bags", "rucksack", 9800, {
    material: "22L waxed canvas daypack, padded laptop sleeve.",
    rating: { average: 4.6, count: 74 },
    compareAt: 12000,
    reviews: [{ id: "rk1", rating: 5, body: "Perfect one-bag carry for overnights.", author: "Lena F.", date: "2026-06-08T10:00:00Z", verified: true }],
    badge: { intent: "sale", text: "Sale" },
  }),
  simple("prod_dopp", "Dopp Kit", "dopp-kit", "bags", "dopp", 3400, {
    material: "Waxed canvas wash bag, wipe-clean lining.",
    rating: { average: 4.3, count: 22 },
  }),

  simple("prod_cap", "Canvas Cap", "canvas-cap", "accessories", "cap", 2400, {
    material: "6-panel washed canvas, brass buckle.",
    rating: { average: 4.4, count: 61 },
    reviews: [{ id: "c1", rating: 4, body: "Good structure, breaks in nicely.", author: "Iris W.", date: "2026-05-20T10:00:00Z" }],
  }),
  simple("prod_socks", "Trail Socks", "trail-socks", "accessories", "socks", 1400, {
    material: "Merino-blend cushioned crew, seamless toe.",
    oos: true,
    rating: { average: 0, count: 0 },
    badge: { intent: "warning", text: "Sold out" },
  }),
  simple("prod_belt", "Leather Belt", "leather-belt", "accessories", "belt", 3800, {
    material: "Full-grain veg-tan leather, solid brass buckle.",
    sizes: [["32", 3800], ["34", 3800], ["36", 3800], ["38", 3800]],
    rating: { average: 4.7, count: 45 },
    reviews: [{ id: "lb1", rating: 5, body: "Will outlive me. Patinas beautifully.", author: "Gabe H.", date: "2026-04-25T10:00:00Z", verified: true }],
  }),
];

export function productByHandle(handle: string): DemoProduct | undefined {
  return products.find((p) => p.handle === handle);
}

export function productsByCategory(categoryId: string): DemoProduct[] {
  return products.filter((p) => p.categoryId === categoryId);
}

export function categoryById(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}

export const featured = products.filter((p) =>
  ["prod_tee", "prod_tote", "prod_baselayer", "prod_rucksack", "prod_mug", "prod_jacket", "prod_cap", "prod_bottle"].includes(p.id)
);
