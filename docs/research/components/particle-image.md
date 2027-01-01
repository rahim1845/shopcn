# Research: particle-image

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Apple and Nike reveal launch products with motion, but the plain photo is always there quickly. Ours lasts about a second.

## States to cover
- default: The photo gathers once, then is a normal image
- failed: The photo didn't load; its description takes its place
- loading: Skeleton in the final shape

## Choices
- Starts when a third of the photo is on screen, only once
- The space is reserved, so nothing jumps
- Without scripts, or if drawing fails, the photo simply shows
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Effects on every photo of a page
2. Making people wait to see the product
3. Replacing the image by a canvas, which drops its description

## A11y pattern
- Stays an img with alt text the whole time
- Pieces are hidden from screen readers
- Shows at once with less motion

## Sources
- https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
- https://www.nngroup.com/articles/microinteractions/
