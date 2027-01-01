# Research: product-feed

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Amazon and social apps show shoppable vertical video. Price and add button stay visible in the better ones; the weaker ones send people away to buy.

## States to cover
- default: First product, ready to add
- soldOut: The button says so and can't be pressed
- loading: Skeleton in the final height

## Choices
- Snaps to one product at a time with the browser's own scrolling
- Only the one in view plays, without sound until asked
- With less motion nothing starts by itself
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store

## Anti-patterns
1. Sound that starts by itself
2. Trapping the page's scroll with no way past
3. Videos without captions when somebody speaks

## A11y pattern
- Previous and next buttons, and arrow keys once focused
- Play, sound and captions are supported per video
- Every product is an article with a heading and a link

## Sources
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll_snap
- https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide
- https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements
