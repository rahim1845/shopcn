# Research: cart-drawer

Date: 2026-07-12. Method: public UX writeups (Vervaunt, CRO Weekly, A/B data
posts), APG dialog pattern, store patterns from public record. Original
synthesis.

## Store patterns
- **Allbirds/Nike/Glossier** — right-side slide-over on add-to-cart:
  line items (thumb, title, variant, qty stepper, remove), subtotal,
  prominent checkout CTA, "continue shopping" close. **Amazon** — no drawer
  (confirmation page). **ASOS** — hover mini-cart desktop, page on mobile.
- Common: subtotal only (tax/shipping deferred with "calculated at
  checkout"), free-shipping progress bar, empty state with CTA back to
  catalog.

## Public research findings
- Drawer vs page A/B data is mixed (desktop +, mobile −); consensus:
  drawer = feedback + quick review surface, NOT the final pre-checkout
  review. Both should exist.
- Dead-end risk: hard-to-find close = trapped users. Close must be obvious
  (X + overlay click + Esc).
- Overloaded drawers (upsells, banners) create decision paralysis — keep to
  items + total + checkout.
- Modal a11y: `role="dialog"`, `aria-modal`, focus trapped inside, focus
  returns to trigger on close, Esc closes (APG dialog pattern).

## Choices
| Question | Choice + why |
|---|---|
| Primitive | Radix Dialog via shadcn Sheet conventions — APG-correct focus trap/restore/Esc for free; NOT hand-rolled (§2: use primitives) |
| Contents | line items + subtotal + checkout CTA + close; upsell slots out of scope v1 |
| Totals | subtotal only + "Taxes and shipping calculated at checkout" (types encode absent-means-uncalculated) |
| Qty changes | delegate per-line to callbacks (`onQuantityChange`, `onRemove`); drawer is presentational — no cart state ownership |
| Empty state | icon + "Your cart is empty" + close-CTA (never a dead end) |
| Announcements | title "Shopping cart (N items)"; total count in trigger badge is store-nav's job |
| Remove | per-line remove button labeled "Remove {title}" (not icon-only-unlabeled) |

## Anti-patterns (wild)
1. No visible close / overlay not clickable — dead end.
2. Focus not trapped (SR/keyboard users lost behind overlay) or not
   returned to trigger on close.
3. Estimated tax shown as $0.00 (reads as tax-free).
4. Unlabeled icon-only remove buttons ("button, button, button").
5. Upsell carousels crowding out the checkout CTA.

## A11y pattern
APG (modal) dialog: labeled by visible "Cart" heading, focus trap +
restore, Esc + overlay + button close; line-item list is a `<ul>`;
remove buttons individually named; subtotal changes announced via
polite live region.

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- https://vervaunt.com/ecommerce-cart-drawers-examples-technologies-ux-best-practices
- https://ecomhint.com/blog/cart-drawer-vs-cart-page
- https://croweekly.substack.com/p/are-cart-drawers-bad
