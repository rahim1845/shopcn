# Research: line-item

Date: 2026-07-13. Method: extends cart-drawer research (2026-07-12) — same
public sources — plus cart-page observations from public teardowns. Original
synthesis.

## Store patterns
- Amazon/Nike/ASOS cart rows share one anatomy: thumbnail, title, variant
  text, unit price (sale = struck original), quantity control, remove, line
  total. Mobile stacks price under title; thumbnail stays.
- Remove is an explicit action everywhere sane; quantity-to-zero removal
  exists (Amazon) but tests confusing (accidental deletions).

## Choices
| Question | Choice + why |
|---|---|
| Ownership | Presentational row; emits onQuantityChange/onRemove — cart state lives in the store (same contract as cart-drawer) |
| Element | `<li>` — documented as list-context-only; cart surfaces own the `<ul>` |
| Qty floor | Stops at 1; removal is only the labeled remove action (no accidental zero-outs) |
| Sale | Delegates to price component (unit price + compareAt) |
| Totals | Optional lineTotal display for page contexts; drawer omits it |
| Updating | aria-disabled on controls while a mutation is in flight |

## Anti-patterns (wild)
1. Unlabeled icon-only remove ("button button button").
2. Quantity decrease silently deleting the line at zero.
3. Thumbnail-only link with no text (unlabeled link).
4. Line total recalculated client-side diverging from server cart.

## A11y pattern
List item semantics; every control named with the product title
("Increase quantity of X", "Remove X"); quantity change announced by the
parent's subtotal live region (row itself stays quiet to avoid double
announcements).

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ (drawer context)
- https://baymard.com/learn/checkout-flow-ux-optimization (public guide)
- https://belvg.com/blog/best-practices-for-ecommerce-shopping-carts.html
