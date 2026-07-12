# Research: buy-now-button

Date: 2026-07-13. Method: public checkout-acceleration writeups + add-to-cart
research (2026-07-12). Original synthesis.

## Store patterns
- Amazon "Buy Now" = skip-cart instant checkout; always SECONDARY visual
  weight next to Add to Cart (never two competing primaries). Shopify's
  dynamic checkout buttons follow the same hierarchy.
- Same async/feedback needs as add-to-cart, but navigation follows success —
  the button's own success state matters less than not double-charging.

## Choices
| Question | Choice + why |
|---|---|
| Hierarchy | Outline/secondary style by default — one primary CTA per buy box (add-to-cart) |
| Contract | Same as add-to-cart-button: variant \| null, async onBuyNow, busy = aria-disabled + guard |
| Success | No held success label — consumer navigates to checkout on resolve; button just returns to idle if navigation doesn't happen |
| OOS/null | Native disabled with same labels rationale as add-to-cart |
| Double-submit | Hard guard while busy (double-charging risk > everything) |

## Anti-patterns (wild)
1. Buy-now styled as a second primary (choice paralysis at the buy box).
2. No busy state → double taps → duplicate orders.
3. Buy-now present for OOS variants, failing after click.
4. Focus destroyed mid-request (native disable).

## A11y pattern
Native button; busy = aria-disabled + role=status announcement ("Preparing
checkout"); never-actionable = native disabled.

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/button/
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://vervaunt.com/ecommerce-cart-drawers-examples-technologies-ux-best-practices
