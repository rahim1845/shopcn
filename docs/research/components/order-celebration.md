# Research: order-celebration

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Most confirmation pages lead with a check, thanks and the order number. A short show fits here because the customer's own goal is reached.

## States to cover
- default: The check is drawn and paper falls once
- seenBefore: Same content, no show
- loading: Skeleton of check, title and message

## Choices
- Runs once per order and ends by itself in under two seconds
- Nothing waits for it: links work from the first moment
- Pass celebrate=false when the page is opened again
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Celebrating before the payment went through
2. Confetti again on every reload
3. Covering the order number with the effect

## A11y pattern
- The title is a heading and can take focus when the page is swapped without a reload
- The paper is hidden from screen readers and takes no clicks
- No flashing

## Sources
- https://uxplanet.org/why-confetti-celebrations-backfire-and-how-to-make-them-work-be838a6e7b8b
- https://www.nngroup.com/articles/microinteractions/
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
- https://www.w3.org/WAI/WCAG22/Understanding/status-messages
