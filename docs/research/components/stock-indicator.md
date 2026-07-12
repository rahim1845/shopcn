# Research: stock-indicator

Date: 2026-07-13. Method: availability-messaging conventions from public
record + scarcity-ethics writeups. Original synthesis.

## Store patterns
- Nike/ASOS: "Just a few left" urgency near size selection. Amazon: "Only 3
  left in stock — order soon" + "In Stock"/"Temporarily out of stock" with
  color + text. Backorder/preorder messaging includes an expected date where
  known.

## Choices
| Question | Choice + why |
|---|---|
| Input | Variant (uses availableForSale + stockStatus + quantityAvailable) or explicit status props |
| States | inStock (success token) / lowStock (warning + optional true count) / outOfStock (muted, NOT destructive red panic) / backorder / preorder (informational + optional date) |
| Honesty | Shows a count ONLY when quantityAvailable is real data — fabricated scarcity is a dark pattern and the docs say so |
| Signal | Dot icon (aria-hidden) + text; color never alone |
| Live | Announces changes politely when the variant prop changes (selection-driven) |

## Anti-patterns (wild)
1. Fake "only 2 left!" counters (dark pattern; erodes trust and is illegal in some markets).
2. Color-only dots with no text.
3. Out-of-stock in aggressive red reading as an error state.
4. Stock claims that contradict the disabled/enabled state of add-to-cart.

## A11y pattern
Text status with aria-hidden dot; component wrapped in role=status (polite)
so variant-driven changes announce; tokens guarantee AA.

## Sources
- https://www.nngroup.com/articles/scarcity-principle-ux/ (public)
- https://baymard.com/blog/current-state-ecommerce-product-page-ux (public)
- https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html
