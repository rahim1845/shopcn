# Research: shipping-progress-bar

Date: 2026-07-13. Method: free-shipping threshold research from public
sources (2026-07-13 search: threshold progress messaging reduces abandonment
15–23% and lifts AOV; place above the cart list). Original synthesis.

## Store patterns
- Cart/drawer bar: "You're $12 away from free shipping" + progress fill;
  crossing the threshold flips to "You've unlocked free shipping 🎉".
  Placed at the top of the cart surface.

## Choices
| Question | Choice + why |
|---|---|
| Data | subtotal + threshold (Money, same currency) — remaining derived internally; no cart math beyond subtraction |
| Semantics | role=progressbar with aria-valuenow/min/max + visible text message (never bar-only) |
| Reached | Success-token fill + unlocked message; announced politely ONCE on crossing (live region) |
| Currency guard | Mismatched currencies render nothing (data error tolerance, like price) |
| Honesty | Docs: threshold must match the store's real shipping policy |

## Anti-patterns (wild)
1. Bar-only progress with no text amount.
2. Announcing every cent change (live-region spam) — announce only the unlock.
3. Progress persisting at 99% due to rounding (minor-unit math avoids this).
4. Threshold bars that lie about the actual policy.

## A11y pattern
progressbar role with value semantics + visible message text; polite
one-time unlock announcement; success color paired with text.

## Sources
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://www.w3.org/WAI/ARIA/apg/patterns/meter/
- https://belvg.com/blog/best-practices-for-ecommerce-shopping-carts.html
