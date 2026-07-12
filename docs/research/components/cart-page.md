# Research: cart-page

Date: 2026-07-13. Method: public cart UX guides + drawer-vs-page data from
cart-drawer research (2026-07-12). Original synthesis.

## Store patterns
- The page (vs drawer) is the pre-checkout REVIEW surface: full line items,
  editable quantities, promo entry, complete cost breakdown, prominent
  checkout CTA, continue-shopping path. Mobile-critical (drawers underperform
  on mobile in published A/B data).
- Checkout CTA appears above the fold AND after the summary on long carts.
- Empty cart is a recovery surface: message + CTA to catalog (+ optionally
  featured products), never a dead end.

## Choices
| Question | Choice + why |
|---|---|
| Composition | line-item rows + order-summary + optional promo slot + CTA; the page is a composition, not a re-implementation |
| Layout | Two-column ≥md (items | summary sidebar), stacked mobile; summary sticky on desktop |
| Ownership | Presentational: same callback contract as cart-drawer (onQuantityChange/onRemove/onCheckout) |
| Empty | Message + continue-shopping link (href — it's a page, navigation is honest) |
| Totals note | "Taxes and shipping calculated at checkout" under summary when absent |
| Heading | h1 "Your cart (N items)" — page-level landmark |

## Anti-patterns (wild)
1. Cart page that can't edit quantities (forces re-entry via product pages).
2. Checkout CTA below an upsell wall.
3. Empty cart dead end (no path back to catalog).
4. Promo field front-loaded and screaming (see promo-code-input).

## A11y pattern
`<main>`-suitable section with h1; items as `<ul>`; summary via
order-summary's dl; subtotal changes announced once (order-summary live
region); CTA is a real link/button named "Checkout".

## Sources
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://ecomhint.com/blog/cart-drawer-vs-cart-page
- https://belvg.com/blog/best-practices-for-ecommerce-shopping-carts.html
