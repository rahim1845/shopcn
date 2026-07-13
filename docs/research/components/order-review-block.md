# Research: order-review-block

Date: 2026-07-13. Method: final-review-step conventions from public checkout
guides. Original synthesis.

## Store patterns
- The last pre-purchase screen: contact, shipping address, shipping method,
  payment summary (last4/wallet name only), each with an Edit link back to
  its step; then items + totals + place-order.
- Baymard public: a review step measurably reduces error-driven support
  contacts; Edit links must return the user to the RIGHT step with state
  intact.

## Choices
| Question | Choice + why |
|---|---|
| Structure | dl-style rows: {id, label, value(ReactNode), editHref?/onEdit?} — generic enough for contact/address/shipping/payment |
| Edit | Link (href) or button (onEdit), accessibly named "Edit {label}" — never a bare "Edit" ×4 |
| Address | Renders Address values formatted line-by-line (helper included) |
| Payment | Values are consumer-provided text ("Visa ending 4242") — never raw payment data (brief §2) |
| Composition | Items/totals stay in line-item/order-summary — this block is the settings summary only |

## Anti-patterns (wild)
1. Four identical bare "Edit" links (SR users can't tell them apart).
2. Review step showing raw card numbers.
3. Edit links that restart checkout instead of jumping to the step.
4. No review step at all before place-order.

## A11y pattern
Section labeled "Review your order"; each row a group with dt/dd; edit
controls named per row; address as <address> with line breaks, not
comma-run-ons.

## Sources
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://design-system.service.gov.uk/patterns/check-answers/
- https://www.w3.org/WAI/tutorials/
