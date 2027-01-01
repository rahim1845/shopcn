# Research: sold-out-dissolve

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Nike and Adidas drops switch to sold out live. Stores that also offer a reminder give the visit a second chance.

## States to cover
- default: In stock: a normal product tile
- soldOut: Faint photo with the message and the button
- notified: The button confirms the request
- loading: Skeleton in the final shape

## Choices
- The photo dissolves only when stock runs out while watching; a page opened later shows the end at once
- Coming back in stock plays it backwards
- Name and link stay usable in every state
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Removing the product, so a shared link leads nowhere
2. Dimming the tile without saying why
3. Inventing scarcity that isn't there

## A11y pattern
- Both changes are announced with the product's name
- The message is text, not only a faded photo
- The button stays focusable after it was used

## Sources
- https://www.w3.org/WAI/WCAG22/Understanding/status-messages
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
- https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum
