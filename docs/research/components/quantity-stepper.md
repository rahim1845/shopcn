# Research: quantity-stepper

Date: 2026-07-13. Method: APG spinbutton spec + public cart/PDP conventions.
Original synthesis.

## Store patterns
- PDP/cart quantity controls: −/+ buttons around a numeric value; often a
  direct-type input on desktop (Amazon uses a select <10, input ≥10).
- Max limits reflect stock (`quantityAvailable`); floors at 1 in carts
  (remove is explicit — line-item research).

## Choices
| Question | Choice + why |
|---|---|
| Pattern | APG **spinbutton**: input[type=text inputmode=numeric] with role=spinbutton + aria-valuenow/min/max, −/+ buttons as named siblings; ArrowUp/Down step, Home/End jump to min/max |
| Typing | Allowed; commit on blur/Enter; non-numeric/out-of-range input clamps back |
| Bounds | min default 1, max from quantityAvailable when given; buttons aria-disabled at bounds |
| Ownership | Controlled (`value` + `onChange(value)`) — carts are server state |
| Announcement | Value change announced via the input's own value; buttons named 'Increase/Decrease quantity' |

## Anti-patterns (wild)
1. type=number spinners with browser quirks (scroll-to-change accidents).
2. Unlabeled −/+ icon buttons.
3. Letting 0/empty through and silently deleting the line.
4. No max clamp → 'only 3 left' discovered at checkout error.

## A11y pattern (APG Spinbutton)
role=spinbutton on the editable field, aria-valuenow/valuemin/valuemax,
ArrowUp/ArrowDown ±1, Home/End to bounds; adjacent buttons named; all three
share one visible label association.

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
