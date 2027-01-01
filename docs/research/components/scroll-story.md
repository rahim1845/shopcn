# Research: scroll-story

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Apple product pages made this familiar. The versions that change scroll speed are the ones people complain about, so this one doesn't.

## States to cover
- default: First step active, its photo on the stage
- loading: Skeleton of title, photo and text

## Choices
- The page scrolls normally; nothing holds or speeds it up
- Beside the words on wide screens, above them on narrow ones
- Calm fades between photos; bold wipes the next one up
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Taking over the scroll wheel
2. Ten steps before the price
3. Text that exists only inside the photos

## A11y pattern
- Steps are an ordered list with headings, readable without scrolling effects
- Only the photo on stage is exposed
- Inactive headings stay readable, never faded out

## Sources
- https://developer.mozilla.org/en-US/docs/Web/CSS/position
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
- https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum
