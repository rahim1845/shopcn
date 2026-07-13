# Research: order-confirmation

Date: 2026-07-13. Method: confirmation-page conventions from public checkout
guides. Original synthesis.

## Store patterns
- Success heading + order number ("Order #1042 confirmed"), email note,
  address + method summary, items + totals, continue-shopping path. The
  order number is copyable; support links nearby.
- Public research: the confirmation page is where anxiety resolves —
  ambiguity ("did it work?") drives duplicate orders and support tickets.

## Choices
| Question | Choice + why |
|---|---|
| Structure | Success header (h1 + order number + email note) + composition slots: order-review-block rows, line-items (readOnly), order-summary (complete) |
| Order number | Visible, in a <strong>, part of the heading's section — no copy-button in v1 (clipboard API adds scope) |
| Composition | Consumes an Order; renders sub-components rather than re-implementing |
| Continue | continueHref link always present |
| Email | confirmationEmail prop renders "A confirmation was sent to X" |

## Anti-patterns (wild)
1. Confirmation with no order number visible.
2. Totals recomputed/differing from the charged amount.
3. Dead-end page with no path back.
4. "Check your email" with no email shown (which one?).

## A11y pattern
h1 success heading; order number as text; the page composes accessible
sub-components; status is conveyed by heading text (page navigation IS the
announcement).

## Sources
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://www.nngroup.com/articles/confirmation-dialog/ (principles)
