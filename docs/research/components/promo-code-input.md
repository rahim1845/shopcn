# Research: promo-code-input

Date: 2026-07-13. Method: public promo/coupon UX writeups (Voucherify guide,
Baymard learn pages), store patterns from public record. Original synthesis.

## Store patterns
- A prominent empty promo field makes non-code-holders leave to hunt for
  codes (documented abandonment driver) — hence the common "Have a promo
  code?" disclosure that expands to the field (ASOS, many Shopify themes).
  Highly promotional brands expose the field by default.
- Applied state shows the code as a removable chip + the discount amount
  appears in the order summary; errors are inline and specific-ish
  ("expired", "not applicable") but never leak validity oracle detail.

## Choices
| Question | Choice + why |
|---|---|
| Disclosure | `collapsible` prop (default true): renders a "Have a promo code?" toggle first — the research-backed default; `collapsible={false}` for promo-heavy brands |
| Ownership | Emits `onApply(code) => Promise<void>`; a rejected promise = invalid code (message from `error` prop or default). Validation is the store's job |
| Applied | Shows code chip + labeled remove button; input hidden while applied |
| Busy | Same async pattern as add-to-cart: aria-disabled during apply, focus preserved |
| Casing | Code trimmed; casing preserved (servers differ); empty submit blocked |

## Anti-patterns (wild)
1. Big empty promo field front-loaded in checkout (sends shoppers code-hunting).
2. Errors as toasts detached from the field (SR users miss them).
3. Applied code with no way to remove it.
4. Field cleared on failure (retyping near-miss codes).

## A11y pattern
Labeled text input + submit button; error rendered inline, associated via
aria-describedby, announced via role=status; disclosure toggle is a button
with aria-expanded/aria-controls; applied chip's remove button named
("Remove code SUMMER10").

## Sources
- https://www.voucherify.io/blog/coupon-promotions-ui-ux-best-practices-inspirations
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
