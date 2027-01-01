# Research: glass-nav

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Apple uses a translucent bar over photos. Nike and Zara stay solid as soon as the page scrolls, because text over photos gets hard to read; the base color here does that job.

## States to cover
- default: Current link highlighted, cart with a count
- emptyCart: No number on the cart; its name says it is empty
- loading: Skeleton with the final height

## Choices
- The highlight flows to the hovered or focused link and back to the current page
- Long link rows scroll sideways inside the bar
- Calm is frosted glass in every browser; bold also bends the picture behind it in Chrome and Edge
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Glass so clear that the text disappears over a busy photo
2. Bending effects with no fallback, which leave other browsers with no bar at all
3. Stacking several glass layers, which is slow and hard to read

## A11y pattern
- Landmark with a name and aria-current on the open page
- Solid background for people who ask for less transparency
- The cart link's name includes the count

## Sources
- https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter
- https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
