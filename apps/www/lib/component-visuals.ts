/**
 * Pointers that turn context.json into pictures. The words always come from
 * context.json; this file only says WHERE each anatomy part sits in the live
 * demo (same order as `anatomy`) and HOW to bring the demo into a state it
 * has no switch for. A part or state with no pointer still renders as text,
 * and the test beside this file fails when anatomy and pointers drift apart.
 */

export interface PartPointer {
  /** CSS selector inside the demo. Omit when the demo never shows the part. */
  sel?: string;
  /** The only demo state that shows the part, if it isn't always there. */
  state?: string;
  /** Measure the text itself instead of the element's box. */
  text?: boolean;
  /** Vertical anchor for the pointer, 0 (top) to 1 (bottom). Default 0.5. */
  y?: number;
}

export type Step = { click: string } | { type: string; value: string };

export interface StateRecipe {
  /** Demo switch to press first. Defaults to the state's own name. */
  tab?: string;
  steps?: Step[];
  /** For moments that pass: hold the picture once this text shows up. */
  freeze?: string;
}

export interface ComponentVisual {
  /** State the anatomy is drawn in; the one that shows the most parts. */
  base?: string;
  parts: PartPointer[];
  recipes?: Record<string, StateRecipe>;
  /**
   * Full-width drawing with numbered pins and the labels underneath, for
   * components too wide to sit between two label columns. "row" puts the pins
   * above it (shallow components), "gutter" beside it.
   */
  pins?: "row" | "gutter";
  /** Needs its own window: portals to <body>, or lays out by window width. */
  frame?: { width: number; height: number; states?: Record<string, { width: number; height: number }> };
}

const openCart: Step[] = [{ click: "[aria-haspopup=dialog]" }];
const submitCode: Step[] = [{ type: "input", value: "SUMMER10" }, { click: "input + button" }];
const wrongCode: Step[] = [{ type: "input", value: "SPRING" }, { click: "input + button" }];

const writeReview: Step[] = [
  { type: "textarea", value: "Soft, heavy, and it kept its shape after ten washes." },
  { click: "button[type=submit]" },
];
const pressTwice: Step[] = [{ click: "button" }, { click: "button" }];
const openForm: Step[] = [{ click: "button" }];

export const VISUALS: Record<string, ComponentVisual> = {
  "add-to-cart-button": {
    parts: [
      { sel: "button" },
      { sel: "button", text: true },
      { sel: "[role=status].sr-only" },
      { sel: "[role=status].text-destructive", state: "error" },
    ],
    recipes: {
      busy: { steps: [{ click: "button" }] },
      success: { tab: "default", steps: [{ click: "button" }], freeze: "Added" },
      error: { steps: [{ click: "button" }] },
    },
  },
  "address-form": {
    parts: [
      { sel: "form", y: 0.02 },
      { sel: "[role=alert]", state: "invalid" },
      { sel: "form > div" },
      { sel: "label > span", text: true },
      { sel: "select" },
      { sel: "button[type=submit]" },
    ],
  },
  "announcement-bar": {
    base: "dismissible",
    parts: [{ sel: "aside", y: 0.1 }, { sel: "aside p", text: true }, { sel: "aside button" }],
    recipes: { dismissed: { tab: "dismissible", steps: [{ click: "aside button" }] } },
  },
  breadcrumbs: {
    parts: [{ sel: "nav", y: 0 }, { sel: "ol", y: 1 }, { sel: "li a" }, { sel: "li [aria-hidden]" }],
  },
  "buy-now-button": {
    parts: [
      { sel: "span + span > button" },
      { sel: "span + span > button", text: true },
      { sel: "span + span > [role=status]" },
    ],
    recipes: {
      busy: { tab: "default", steps: [{ click: "span + span > button" }], freeze: "Preparing" },
      error: { steps: [{ click: "span + span > button" }] },
    },
  },
  "cart-drawer": {
    frame: { width: 560, height: 520 },
    parts: [
      { sel: "[aria-haspopup=dialog]" },
      { sel: "[data-state=open].inset-0", y: 0.8 },
      { sel: "[role=dialog]", y: 0.62 },
      { sel: "[role=dialog] > header" },
      { sel: "[role=dialog] > ul", y: 0.42 },
      { sel: "[role=dialog] li button[aria-label^=Decrease]" },
      { sel: "[role=dialog] li button:not([aria-label])" },
      { sel: "[role=dialog] > footer" },
      { sel: "[role=dialog] > div", state: "empty" },
    ],
    recipes: {
      default: { steps: openCart },
      empty: { steps: openCart },
      updating: { steps: openCart },
      loading: { steps: openCart },
      closed: { tab: "default" },
    },
  },
  "cart-page": {
    parts: [
      { sel: "h1", text: true },
      { sel: "section ul", y: 0.3 },
      { sel: "section > div > div", y: 0.3 },
      { sel: "section > div > div > p", text: true },
      { sel: "section > div > div > a", text: true },
      { sel: "section > h1 + p", state: "empty" },
    ],
  },
  "category-card": {
    parts: [
      { sel: "article", y: 0 },
      { sel: "article", y: 1 },
      { sel: "article > div" },
      { sel: "h3 a", text: true },
      { sel: "h3 + p", text: true },
    ],
  },
  "checkout-steps": {
    pins: "row",
    parts: [
      { sel: "nav", y: 0 },
      { sel: "ol", y: 1 },
      { sel: "li button" },
      { sel: "[aria-current=step] > span" },
      { sel: "[aria-current=step] + li > span" },
    ],
  },
  "express-checkout-buttons": {
    parts: [
      { sel: "[role=group]", y: 0 },
      { sel: "[role=group] > button" },
      { sel: "[role=group] > button + button" },
      { sel: "[role=group] + p" },
    ],
  },
  "filter-panel": {
    base: "filtered",
    parts: [
      { sel: "[role=group] > :first-child", state: "filtered" },
      { sel: "button[aria-expanded]" },
      { sel: "label:has(input)" },
      { sel: "label:has(input) > span:last-child", text: true },
    ],
    recipes: {
      collapsedGroup: { tab: "default", steps: [{ click: "button[aria-expanded]" }] },
      zeroCount: { tab: "default" },
    },
  },
  "line-item": {
    parts: [
      { sel: "li", y: 0.1 },
      { sel: "li > img" },
      { sel: "li > div > p", text: true },
      { sel: "li button[aria-label^=Decrease]" },
      { sel: "li button:not([aria-label])", text: true },
      { sel: "li > div:last-child" },
    ],
  },
  "order-confirmation": {
    parts: [
      { sel: "header" },
      { sel: "section[aria-label='Review your order']" },
      { sel: "ul[aria-label=Items]" },
      { sel: "[role=group]" },
      { sel: "section > a" },
      {},
    ],
  },
  "order-history-item": {
    parts: [
      { sel: "li", y: 0.1 },
      { sel: "li", y: 0.9 },
      { sel: "h3 + p", text: true },
      { sel: "article > div:last-child > span:first-child" },
      { sel: "article > div:last-child > span:last-child" },
    ],
    recipes: { delivered: { tab: "default" } },
  },
  "order-review-block": {
    parts: [{ sel: "section", y: 0 }, { sel: "dl > div" }, { sel: "dd button" }, { sel: "address" }],
  },
  "order-summary": {
    parts: [
      { sel: "[role=group]", y: 0 },
      { sel: "dl", y: 0.1 },
      { sel: "dl > div:nth-child(2) dd", text: true },
      { sel: "dl > div:nth-child(2)", state: "discounted" },
      { sel: "dl > div:last-child" },
      {},
    ],
  },
  "order-tracking-timeline": {
    base: "withUpcoming",
    parts: [
      { sel: "ol", y: 0.9 },
      { sel: "li" },
      { sel: "[aria-current=step]" },
      { sel: "[aria-current=step] + li", state: "withUpcoming" },
      { sel: "ol ~ a, p > a", text: true },
    ],
  },
  "pagination-load-more": {
    parts: [{ sel: "p", text: true }, { sel: "button" }, { sel: "[role=status]" }],
    recipes: { loadingMore: { tab: "default", steps: [{ click: "button" }], freeze: "Loading" } },
  },
  "payment-method-selector": {
    parts: [{ sel: "fieldset", y: 0 }, { sel: "label" }, { sel: "label + div" }],
  },
  price: {
    base: "sale",
    parts: [
      { sel: "span > span:not(.sr-only)", text: true },
      { sel: "s", state: "sale" },
      { sel: "s > .sr-only", state: "sale" },
      { sel: "div > div > div > span", state: "range" },
      { sel: "span > span ~ span, span > small", state: "unitPriced" },
    ],
  },
  "product-badge": { parts: [{ sel: "div > div > span" }] },
  "product-card": {
    parts: [
      { sel: "article", y: 0 },
      { sel: "article", y: 1 },
      { sel: "article > div" },
      { sel: "article > div > span" },
      { sel: "h3", text: true },
      { sel: "h3 + p", text: true },
      { sel: "h3 ~ span", text: true },
      { sel: "h3 ~ p:last-child", text: true },
      { sel: "article > div > span.bottom-0", state: "outOfStock" },
    ],
  },
  "product-description-tabs": {
    parts: [{ sel: "[role=tablist]" }, { sel: "[role=tab]" }, { sel: "[role=tabpanel]" }],
    recipes: { selected: { tab: "default", steps: [{ click: "[role=tab] + [role=tab]" }] } },
  },
  "product-gallery": {
    parts: [{ sel: "[role=tabpanel]" }, { sel: "[role=tablist]" }, { sel: "[role=tab]" }],
    recipes: { selected: { tab: "default", steps: [{ click: "[role=tab] + [role=tab]" }] } },
  },
  "product-grid": {
    pins: "gutter",
    parts: [
      { sel: "div > p", text: true },
      { sel: "ul[aria-label=Products]", y: 0 },
      { sel: "li article" },
      { sel: "ul[aria-label=Products]", state: "loading" },
      { sel: "div:has(> p + button)", state: "empty" },
    ],
  },
  "promo-code-input": {
    base: "expanded",
    parts: [
      { sel: "button[aria-expanded]", state: "default" },
      { sel: "input" },
      { sel: "input + button" },
      { sel: "[role=status].text-destructive", state: "error" },
      { sel: "div > div:has(> button):not(:has(input))", state: "applied" },
    ],
    recipes: {
      applying: { tab: "expanded", steps: submitCode, freeze: "Applying" },
      error: { steps: wrongCode },
    },
  },
  "quantity-stepper": {
    parts: [{ sel: "label", text: true }, { sel: "button" }, { sel: "input" }],
    recipes: { atMin: { tab: "default", steps: [{ click: "button" }] } },
  },
  "rating-stars": {
    parts: [
      { sel: "p > span:first-child" },
      { sel: ".sr-only" },
      { sel: "p > span:nth-child(3)", text: true },
      { sel: "p > span:nth-child(2)", text: true },
    ],
  },
  "reviews-section": {
    parts: [
      { sel: "section > div:nth-of-type(2)" },
      { sel: "section > ul" },
      { sel: "section > ul ~ ul" },
      { sel: "section > ul ~ button" },
      { sel: "h2 + button" },
    ],
  },
  "search-bar": {
    base: "filled",
    parts: [
      { sel: "form", y: 0 },
      { sel: "input" },
      { sel: "input ~ button", state: "filled" },
      { sel: "button[type=submit]" },
      { sel: "[role=status]" },
    ],
    recipes: { filled: { tab: "default", steps: [{ type: "input", value: "Organic tee" }] } },
  },
  "shipping-method-selector": {
    parts: [
      { sel: "fieldset", y: 0 },
      { sel: "label" },
      { sel: "label > span:last-child", text: true },
      { sel: "label > span > span + span", text: true },
      { sel: "div > div > p", state: "awaitingAddress" },
    ],
    recipes: { free: { tab: "default" } },
  },
  "shipping-progress-bar": {
    parts: [{ sel: "p", text: true }, { sel: "[role=progressbar]" }, { sel: "[role=status]" }],
  },
  "sort-dropdown": { parts: [{ sel: "label", text: true }, { sel: "select" }] },
  "stock-indicator": {
    base: "backorder",
    parts: [{ sel: "p > span" }, { sel: "p", text: true }, { sel: "time", state: "backorder" }],
  },
  "store-nav": {
    pins: "row",
    frame: { width: 1040, height: 104, states: { mobileMenuOpen: { width: 375, height: 240 } } },
    parts: [
      { sel: "header", y: 0 },
      { sel: "nav a", text: true },
      { sel: "nav > div > ul" },
      { sel: "button[aria-expanded]", state: "mobileMenuOpen" },
      { sel: "nav form" },
      { sel: "button[aria-label^=Cart]" },
    ],
    recipes: { mobileMenuOpen: { tab: "default", steps: [{ click: "button[aria-expanded]" }] } },
  },
  "trust-badges": { parts: [{ sel: "ul", y: 0 }, { sel: "li" }] },
  "variant-selector": {
    base: "selected",
    parts: [
      { sel: "div:has(> [role=radiogroup])", y: 0.8 },
      { sel: "div:has(> [role=radiogroup]) > div", text: true },
      { sel: "[role=radio]" },
      { sel: "[role=radio] > span" },
      { sel: "[role=radio][aria-disabled=true]" },
      { sel: ".sr-only" },
      { sel: "[role=status]:not(.sr-only)", state: "unavailableCombination" },
    ],
  },
  "wishlist-toggle": {
    parts: [{ sel: "button" }, { sel: "svg" }, { sel: "button > span", text: true }, { sel: "[role=status]" }],
    recipes: { busy: { tab: "failure" } },
  },
  "bundle-builder": {
    parts: [
      { sel: "h2", text: true },
      { sel: "li:nth-child(2)" },
      { sel: "[role=status]:not(p)", y: 0.3 },
      { sel: ".text-success", text: true },
      { sel: "section button" },
    ],
    recipes: {
      busy: { steps: [{ click: "section button" }] },
      success: { tab: "default", steps: [{ click: "section button" }], freeze: "Added to cart" },
      error: { steps: [{ click: "section button" }] },
    },
  },
  "cart-toast": {
    parts: [
      { sel: "[role=status]" },
      { sel: ".pointer-events-auto", y: 0.12 },
      { sel: "[aria-label=Close]" },
      { sel: "a[href]" },
      { sel: "a[href] + button" },
    ],
    recipes: { hidden: { tab: "default", steps: [{ click: "[aria-label=Close]" }] } },
  },
  "delivery-estimate": {
    base: "cutoff",
    parts: [
      { sel: "strong", text: true },
      { sel: "[role=status] + p", state: "cutoff", text: true },
      { sel: "p:has(> button)", text: true },
      { sel: "button" },
    ],
    recipes: {
      editing: { tab: "default", steps: openForm },
      error: { steps: [...openForm, { click: "button[type=submit]" }] },
    },
  },
  "image-compare": {
    parts: [
      { sel: "img + img", y: 0.25 },
      { sel: "img", y: 0.8 },
      { sel: "input + div" },
      { sel: "img ~ span" },
      { sel: "input", y: 0.62 },
    ],
  },
  "price-range-slider": {
    base: "narrowed",
    parts: [
      { sel: ".items-end[aria-hidden]", state: "narrowed" },
      { sel: "span.bg-muted" },
      { sel: "input[type=range]" },
      { sel: "input[type=text]" },
      { sel: "[role=status]", text: true },
      { sel: "[role=status] + button", state: "narrowed" },
    ],
  },
  "product-carousel": {
    parts: [
      { sel: "h2", text: true },
      { sel: "section > div a", text: true },
      { sel: "section button" },
      { sel: "section > ul", y: 0.95 },
      { sel: "li article" },
    ],
  },
  "review-form": {
    base: "invalid",
    parts: [
      { sel: "fieldset > div" },
      { sel: "input[id$=headline]" },
      { sel: "textarea" },
      { sel: "input[id$=name]" },
      { sel: "button[type=submit]" },
      { sel: "p[id$=body-error]", text: true, state: "invalid" },
    ],
    recipes: {
      invalid: { tab: "default", steps: [{ click: "button[type=submit]" }] },
      busy: { steps: writeReview },
      error: { steps: writeReview },
      success: {
        tab: "default",
        steps: [{ click: "input[value='5']" }, { type: "input[id$=name]", value: "Sam R." }, ...writeReview],
      },
    },
  },
  "sale-countdown": {
    parts: [{ sel: "p:has(+ [role=timer])", text: true }, { sel: "[role=timer]" }, { sel: "time", text: true }],
  },
  "shop-the-look": {
    base: "open",
    parts: [
      { sel: "section img", y: 0.12 },
      { sel: "button[aria-expanded]" },
      { sel: "[id$=card]", state: "open" },
      { sel: "section ul", y: 0.3 },
    ],
    recipes: { open: { tab: "default", steps: [{ click: "button[aria-expanded]" }] } },
  },
  "size-guide": {
    base: "open",
    frame: { width: 680, height: 560, states: { default: { width: 380, height: 140 } } },
    parts: [
      { sel: "[aria-haspopup=dialog]" },
      { sel: "[role=dialog]", y: 0.03 },
      { sel: "[role=dialog] [role=group]" },
      { sel: "[role=dialog] table" },
      { sel: "[role=dialog] ul" },
    ],
    recipes: {
      open: { tab: "default", steps: openCart },
      loading: { steps: openCart },
      empty: { steps: openCart },
    },
  },
  "slide-to-confirm": {
    parts: [
      { sel: "div:has(> button)", y: 0.08 },
      { sel: "div:has(> button) > span:first-child", state: "busy" },
      { sel: "div:has(> button) > span + span", text: true },
      { sel: "button" },
      { sel: "p[role=status]" },
    ],
    recipes: {
      armed: { tab: "default", steps: openForm },
      busy: { steps: pressTwice },
      success: { tab: "default", steps: pressTwice, freeze: "Order placed" },
      error: { steps: pressTwice },
    },
  },
  "sticky-buy-bar": {
    parts: [
      { sel: "[role=region]", y: 0.04 },
      { sel: "[role=region] img" },
      { sel: "[role=region] p + p", text: true },
      { sel: "[role=region] button" },
    ],
  },
  // --- motion set
  "liquid-add-to-cart": {
    base: "inCart",
    parts: [
      { sel: "button.absolute", y: 0.1 },
      { sel: "button.absolute", text: true },
      { sel: "a[href='/cart']" },
      { sel: "p[role=status]" },
    ],
    recipes: {
      busy: { tab: "default", steps: [{ click: "button.absolute" }], freeze: "Adding" },
      error: { steps: [{ click: "button.absolute" }] },
    },
  },
  "liquid-shipping-bar": {
    parts: [
      { sel: "[role=progressbar]", y: 0.1 },
      { sel: "[role=progressbar]" },
      { sel: "[role=progressbar] > div" },
      { sel: "span[role=status]" },
    ],
  },
  "glass-nav": {
    pins: "row",
    parts: [
      { sel: "header", y: 0 },
      { sel: "header > a:first-of-type" },
      { sel: "header nav li:nth-child(4)" },
      { sel: "header li[data-active=true]" },
      { sel: "header > a:last-of-type" },
    ],
  },
  "liquid-switch": {
    parts: [
      { sel: "legend", text: true },
      { sel: "fieldset > div", y: 0.05 },
      { sel: "label[data-active=true]" },
      { sel: "label:last-of-type" },
    ],
  },
  "liquid-stepper": {
    base: "limit",
    parts: [
      { sel: "label.sr-only" },
      { sel: "button[aria-label^=Decrease]" },
      { sel: "input" },
      { sel: "button[aria-label^=Increase]" },
      { sel: "p[role=status]" },
    ],
    recipes: { limit: { steps: [{ click: "button[aria-label^=Increase]" }] } },
  },
  "wishlist-burst": {
    base: "withCount",
    parts: [
      { sel: "button[aria-pressed]", y: 0.1 },
      { sel: "button[aria-pressed] svg" },
      { sel: "button[aria-pressed] > span + span" },
      { sel: "button[aria-pressed] + [role=status]" },
    ],
    recipes: { error: { steps: [{ click: "button[aria-pressed]" }], freeze: "Couldn't" } },
  },
  "order-celebration": {
    base: "seenBefore",
    parts: [
      { sel: "section > span" },
      { sel: "section h2", text: true },
      { sel: "section h2 + p", text: true },
      { sel: "section p + p" },
      { sel: "section a" },
    ],
  },
  "particle-image": { parts: [{ sel: "img", y: 0.3 }, { sel: "img", y: 0.75 }] },
  "sold-out-dissolve": {
    base: "soldOut",
    parts: [
      { sel: "article img", y: 0.12 },
      { sel: "article div > p", text: true },
      { sel: "article button" },
      { sel: "article h3" },
    ],
  },
  "depth-carousel": {
    parts: [
      { sel: "section ul", y: 0.05 },
      { sel: "section a[aria-current] > span", y: 0.5 },
      { sel: "section li:nth-child(4)", y: 0.4 },
      { sel: "section a[aria-current] > span + span" },
      { sel: "section ul + div" },
    ],
  },
  "hero-carousel": {
    pins: "gutter",
    base: "automatic",
    parts: [
      { sel: "[aria-roledescription=slide]", y: 0.06 },
      { sel: "[data-photo]", y: 0.25 },
      { sel: "[data-words] h2" },
      { sel: "[aria-label^='Slide 1']" },
      { sel: "[aria-label='Next slide']" },
    ],
  },
  "brand-marquee": {
    pins: "row",
    parts: [{ sel: "section > div", y: 0.1 }, { sel: "section li:nth-child(3)" }, { sel: "section > button" }],
  },
  "swipe-stack": {
    parts: [
      { sel: "[data-depth='0']", y: 0.2 },
      { sel: "[data-depth='0'] > span" },
      { sel: "[data-depth='2']", y: 1 },
      { sel: "button[aria-label=Undo]" },
      { sel: "p[role=status]" },
    ],
  },
  "scroll-story": {
    parts: [
      { sel: "section h2" },
      { sel: "section .sticky", y: 0.3 },
      { sel: "section .sticky span" },
      { sel: "section li:first-child h3" },
      {},
    ],
  },
  "product-feed": {
    parts: [
      { sel: "article", y: 0.15 },
      { sel: "[data-media]", y: 0.4 },
      { sel: "[data-words] h3" },
      { sel: "[data-words] button" },
      { sel: "button[aria-label^=Save]" },
      { sel: "section > p[role=status]" },
    ],
  },
};
