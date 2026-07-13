# Research: checkout-steps

Date: 2026-07-13. Method: checkout progress conventions from public guides +
step-indicator a11y patterns. Original synthesis.

## Store patterns
- Multi-step checkouts show progress: "Cart → Information → Shipping →
  Payment" (Shopify) with the current step highlighted, completed steps
  often linked for going back, future steps inert.
- Baymard public guidance: 3–5 steps, show where the user is, allow going
  BACK without data loss.

## Choices
| Question | Choice + why |
|---|---|
| Semantics | <nav aria-label="Checkout progress"> + <ol>; current step aria-current="step" (the exact attribute for this) |
| Completed | Rendered as links when href/onNavigate provided (going back is a shopper right); sr-suffix "completed" |
| Future | Plain text, never clickable (skipping ahead breaks flows) |
| Numbering | Visible numbers + labels; number alone never carries meaning |
| Data | steps: {id, label, href?}[] + currentStepId |

## Anti-patterns (wild)
1. Progress bars with no step labels (where am I?).
2. Completed steps not navigable (forces restart to edit shipping).
3. Future steps clickable → skipped validation.
4. Current step styled by color only.

## A11y pattern
Ordered list in a labeled nav; aria-current="step"; completed = links with
sr "completed" suffix; visual state paired with text/weight.

## Sources
- https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://design-system.service.gov.uk/ (task list / step patterns)
