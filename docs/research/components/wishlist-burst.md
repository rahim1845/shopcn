# Research: wishlist-burst

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Etsy and ASOS put a heart on the photo and fill it at once. Few say anything when saving fails.

## States to cover
- default: Outline heart
- saved: Filled heart in the sale color
- withCount: Heart with the number of saves
- error: Goes back to how it was and says why
- loading: Round skeleton

## Choices
- Sparks fly only when saving, never when removing
- Pressing fast keeps the speed, so it never feels stuck
- Sparks are drawn above the page and never move the layout
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Asking to sign in before the heart reacts
2. Sparks for removing something
3. A heart under 24 pixels on top of a link

## A11y pattern
- Toggle button: the name stays, aria-pressed carries the state
- Saving, removing and failing are announced
- Sparks are hidden from screen readers and skipped with less motion

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/button/
- https://www.nngroup.com/articles/microinteractions/
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
- https://www.w3.org/WAI/WCAG22/Understanding/status-messages
