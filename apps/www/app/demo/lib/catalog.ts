/**
 * Field Supply demo catalog — richer fixture data shaped exactly like a
 * platform adapter would produce. Drives a full multi-page storefront and
 * exercises the awkward cases the components are built for: sale pricing, an
 * out-of-stock variant combination, a fully-OOS product, price ranges, zero
 * reviews, single- and multi-variant products.
 */

import type { Money, Product } from "@shopcn/types";

const usd = (amount: number): Money => ({ amount, currencyCode: "USD" });
const img = (name: string, alt: string) => ({ src: `/img/demo/${name}.webp`, alt });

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
  { id: "apparel", label: "Apparel", handle: "apparel", image: img("cat-apparel", ""), blurb: "Garment-dyed basics built to outlast the season." },
  { id: "drinkware", label: "Drinkware", handle: "drinkware", image: img("cat-drinkware", ""), blurb: "Stoneware, steel, and enamel for camp and desk." },
  { id: "bags", label: "Bags", handle: "bags", image: img("cat-bags", ""), blurb: "Waxed canvas carry, made to be repaired not replaced." },
  { id: "accessories", label: "Accessories", handle: "accessories", image: img("cat-accessories", ""), blurb: "The small stuff, considered." },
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
    /** Shown after the colour photos: [file, alt]. */
    morePhotos?: [string, string][];
    reviews?: Review[];
    distribution?: DemoProduct["distribution"];
    badge?: DemoProduct["badge"];
  }
): DemoProduct {
  const colorImage = (color: string) =>
    img(`${imgName}-${color.toLowerCase().replace(/\s+/g, "-")}`, `${title} in ${color}`);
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
        image: colorImage(color),
      });
    }
  }
  return {
    id,
    title,
    handle,
    categoryId: "apparel",
    description: `${title}. ${opts.material}`,
    images: [
      ...opts.colors.map(([color]) => colorImage(color)),
      ...(opts.morePhotos ?? []).map(([name, alt]) => img(name, alt)),
    ],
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
    /** Shown after the main photo: [file, alt]. */
    morePhotos?: [string, string][];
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
    images: [img(imgName, title), ...(opts.morePhotos ?? []).map(([name, alt]) => img(name, alt))],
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
  apparel("prod_tee", "Heavyweight Organic Tee", "heavyweight-organic-tee", "tee", 3500, {
    colors: [["Moss", "#3f5a43"], ["Sand", "#cdbd95"], ["Clay", "#b66a50"]],
    sizes: ["S", "M", "L"],
    compareAt: 4500,
    lowStock: "Moss / M",
    oosCombos: ["Sand / L"],
    oosColors: ["Clay"],
    rating: { average: 4.6, count: 128 },
    material: "240gsm organic cotton, boxy fit.",
    morePhotos: [["tee-alt", "Heavyweight Organic Tee in Moss, from the back"]],
    reviews: teeReviews,
    distribution: { 5: 82, 4: 30, 3: 10, 2: 4, 1: 2 },
    badge: { intent: "sale", text: "Sale" },
  }),
  apparel("prod_baselayer", "Merino Base Layer", "merino-base-layer", "baselayer", 6800, {
    colors: [["Slate", "#41525c"], ["Charcoal", "#33393d"]],
    sizes: ["S", "M", "L", "XL"],
    rating: { average: 4.9, count: 64 },
    material: "17.5-micron merino wool, next-to-skin soft.",
    reviews: [{ id: "b1", rating: 5, title: "Worth every cent", body: "No stink after three days on trail. Regulates temp beautifully.", author: "Priya N.", date: "2026-06-11T10:00:00Z", verified: true }],
    distribution: { 5: 58, 4: 5, 3: 1 },
    badge: { intent: "success", text: "Bestseller" },
  }),
  apparel("prod_jacket", "Waxed Trucker Jacket", "waxed-trucker-jacket", "jacket", 14800, {
    colors: [["Field Tan", "#7d6243"], ["Olive", "#4a5335"]],
    sizes: ["S", "M", "L", "XL"],
    rating: { average: 4.7, count: 39 },
    material: "10oz waxed canvas, blanket-lined, ages beautifully.",
    morePhotos: [["jacket-detail", "Close-up of the chest pocket, buttons and striped blanket lining"]],
    reviews: [{ id: "j1", rating: 5, body: "Breaks in like an old friend. Re-waxed mine after a year and it's better than new.", author: "Dev A.", date: "2026-05-22T10:00:00Z", verified: true }],
    badge: { intent: "neutral", text: "New" },
  }),
  apparel("prod_flannel", "Camp Flannel", "camp-flannel", "flannel", 7200, {
    colors: [["Rust", "#8d4b38"], ["Pine", "#33463a"]],
    sizes: ["S", "M", "L"],
    compareAt: 9000,
    rating: { average: 4.4, count: 51 },
    material: "Brushed organic cotton, midweight.",
    reviews: [{ id: "f1", rating: 4, body: "Cozy and well cut. Wish it came in tall sizes.", author: "Rae L.", date: "2026-06-01T10:00:00Z" }],
    badge: { intent: "sale", text: "20% off" },
  }),

  simple("prod_mug", "Stoneware Mug", "stoneware-mug", "drinkware", "mug", 1800, {
    material: "Reactive-glazed stoneware, dishwasher safe.",
    morePhotos: [["mug-use", "Stoneware Mug full of coffee on a desk by a window"]],
    sizes: [["250ml", 1800], ["350ml", 2200]],
    rating: { average: 4.8, count: 42 },
    reviews: [{ id: "m1", rating: 5, body: "The glaze pools differently on every mug. Mine's a keeper.", author: "Tom B.", date: "2026-05-30T10:00:00Z", verified: true }],
    distribution: { 5: 36, 4: 5, 3: 1 },
  }),
  simple("prod_bottle", "Trail Bottle", "trail-bottle", "drinkware", "bottle", 2800, {
    material: "Insulated 18/8 steel, keeps cold 24h.",
    morePhotos: [["bottle-use", "Trail Bottle on a wet rock beside a stream"]],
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
    morePhotos: [["tote-use", "Utility Tote on a bench, packed with bread, greens and a blanket"]],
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
    morePhotos: [["rucksack-use", "Rucksack 22L leaning on a mossy rock beside a forest trail"]],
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
    morePhotos: [["cap-back", "Back of the Canvas Cap, with its strap and brass buckle"]],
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

/** What to show beside a product: same category first, then the rest, in stock only. */
export function relatedProducts(product: DemoProduct, count = 6): DemoProduct[] {
  const others = products.filter((p) => p.id !== product.id && p.variants.some((v) => v.availableForSale));
  return [
    ...others.filter((p) => p.categoryId === product.categoryId),
    ...others.filter((p) => p.categoryId !== product.categoryId),
  ].slice(0, count);
}

const BOUGHT_TOGETHER: Record<string, string[]> = {
  prod_tee: ["prod_cap", "prod_tote"],
  prod_mug: ["prod_tumbler", "prod_bottle"],
  prod_rucksack: ["prod_bottle", "prod_dopp"],
  prod_tote: ["prod_cap", "prod_dopp"],
};

/** The products in the home page photo, with where each one sits in it (percent). */
export const look = {
  image: img("look", "Tan waxed jacket and rust cap on a peg rail, above a bench with a green bottle and an olive rucksack"),
  items: (
    [
      ["prod_jacket", 31, 36],
      ["prod_cap", 75, 17],
      ["prod_bottle", 54, 78],
      ["prod_rucksack", 75, 70],
    ] as const
  ).flatMap(([id, x, y]) => {
    const product = products.find((p) => p.id === id);
    return product ? [{ product, x, y }] : [];
  }),
};

export function boughtTogether(product: DemoProduct): DemoProduct[] {
  return (BOUGHT_TOGETHER[product.id] ?? []).flatMap((id) => products.find((p) => p.id === id) ?? []);
}

/** The in-use or close-up photo, if the product has one. Never another color. */
export function secondPhoto(product: Product) {
  return product.images.find((image) => /-(use|detail|back)\.webp$/.test(image.src));
}
