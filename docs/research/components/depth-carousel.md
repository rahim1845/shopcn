# Research: depth-carousel

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Apple uses snapping rows with arrows. Curved rows appear on launch pages; those that hide the arrows lose mouse users.

## States to cover
- default: The first product in front, the next ones behind it
- loading: Three skeleton cards

## Choices
- Scrolls natively: swipe, trackpad and keyboard all work, and a mouse can grab and throw
- Snaps to one product; the turn follows the scroll exactly
- The arrows stop at both ends
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Moving by itself while someone reads
2. Looping without saying where the row ends
3. Hiding products behind a swipe with no arrows

## A11y pattern
- A named section with a real list
- Focusing a side card brings it to the middle and shows its name
- The position is announced: 2 of 6

## Sources
- https://www.nngroup.com/articles/designing-effective-carousels/
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll_snap
- https://www.w3.org/WAI/ARIA/apg/patterns/carousel/
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
