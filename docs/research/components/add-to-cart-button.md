# Research: add-to-cart-button

Date: 2026-07-12. Method: public UX writeups + APG button pattern; store
patterns from public record. Original synthesis.

## Store patterns
- **Amazon** — persistent yellow CTA; feedback via confirmation panel.
  **Nike** — full-width "Add to Bag", disabled until size chosen, brief
  in-button confirmation. **ASOS** — button swaps label to "Added" ~2s.
  **Allbirds** — button shows price inside; opens mini-cart on add.
- Consistent traits: highest-contrast CTA on the page; disabled until a
  purchasable variant is selected; explicit post-click feedback ON the
  button itself (label swap) and/or cart surface opening.

## Public research findings
- Missing add-to-cart feedback is a documented checkout-UX failure: users
  re-add items (duplicate lines) or doubt the action happened.
- Async add: button must show a working state; double-submit must be
  prevented WITHOUT native `disabled` mid-action (focus loss on disable is a
  known SR trap — focus jumps to body, announcement lost).
- State changes must be announced: `aria-live` region or live label swap
  inside the (still-focused) button.

## Choices
| Question | Choice + why |
|---|---|
| States | idle / busy ("Adding…") / success ("Added ✓" ~2s) / disabled (no variant) / outOfStock ("Out of stock") |
| Double-submit | `aria-disabled` + click guard while busy (keeps focus + announces), native `disabled` ONLY for the never-purchasable case |
| Feedback | label swap inside button + `role="status"` live region mirroring it (sr-safe even if label diffing is missed) |
| Data | takes `variant: Variant | null` — pairs 1:1 with variant-selector's emission |
| Async contract | `onAdd(variant) => Promise<void> \| void`; rejected promise → error state + message, button re-enabled |

## Anti-patterns (wild)
1. No feedback after click (duplicate adds, doubt).
2. Native-disabling the button mid-request — SR focus dumped to body.
3. "Add to cart" enabled with no variant resolved → error toast AFTER click
   (late validation).
4. Success conveyed by color flash only.

## A11y pattern
Native `<button>`; busy = `aria-disabled="true"` + unchanged focus;
`role="status"` polite live region announces "Adding" / "Added" / errors.
Out-of-stock uses text, not just style.

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/button/
- https://baymard.com/blog/current-state-ecommerce-product-page-ux (public)
- https://vervaunt.com/ecommerce-cart-drawers-examples-technologies-ux-best-practices
