# Research: order-summary

Date: 2026-07-13. Method: public checkout UX guides (Baymard learn pages,
industry writeups), receipt/summary patterns from public teardowns. Original
synthesis.

## Store patterns
- Cart/checkout summaries converge on: subtotal → discounts (negative, one
  row per discount with its label/code) → shipping → tax → total (emphasized).
- Leaders surface shipping cost/estimate IN the cart, not at the last step —
  surprise costs are the #1 stated abandonment reason in a decade of public
  surveys (~48% "extra costs too high").
- Pending values shown as text ("Calculated at checkout", "Enter address"),
  never $0.00.

## Choices
| Question | Choice + why |
|---|---|
| Data | Consumes CostBreakdown directly — same shape carts and orders share |
| Absent fields | Text placeholder ("Calculated at checkout"), configurable; NEVER a fake zero (types encode absent-means-uncalculated) |
| Discounts | One row each, label + code + negative formatted amount |
| Semantics | `<dl>` description list — term/value pairs are exactly what this is |
| Total | Visually emphasized + labeled "Total"; currency from Money |
| Live updates | Wrapped in polite live region only when `announceChanges` (cart contexts); static in order confirmation |

## Anti-patterns (wild)
1. Tax/shipping shown as $0.00 before calculation (reads as free).
2. Discount buried by merging into subtotal (shopper can't verify code worked).
3. Total not visually distinct from subtotal (misread at a glance).
4. Currency symbol hand-prepended (locale breakage).

## A11y pattern
Description list (`<dl>`); group labeled "Order summary"; optional polite
live region for cart contexts; discount rows readable as "Discount,
SUMMER10, minus $7.00".

## Sources
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://www.designstudiouiux.com/blog/ecommerce-checkout-ux-best-practices/
- https://technologyadvice.com/blog/sales/checkout-optimization/
