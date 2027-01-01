# Research: hero-carousel

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
ASOS and Zara lead with one strong picture; stores with several campaigns use slides. Research finds that few people get past the first, so the first must stand alone.

## States to cover
- default: First slide, moved by hand
- automatic: Goes on by itself with a stop button
- singleSlide: One slide without controls
- loading: Skeleton in the final height

## Choices
- Automatic slides are off unless asked for, and always off on touch and with less motion
- They wait while the pointer or focus is on them, and stop for good once someone takes over
- Each slide stays at least four seconds
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Slides that change while someone is reading
2. Offers that exist only on slide three
3. Text baked into the photo

## A11y pattern
- Carousel and slide roles with names such as 2 of 3
- A stop button comes with every automatic carousel
- A dark fade behind the text keeps it readable on any photo

## Sources
- https://baymard.com/blog/homepage-carousel
- https://www.nngroup.com/articles/designing-effective-carousels/
- https://www.w3.org/WAI/ARIA/apg/patterns/carousel/
- https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide
- https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum
