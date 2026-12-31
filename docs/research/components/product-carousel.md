# Research: product-carousel

Date: 2026-12-31. Method: web search on carousel and horizontal-scroll usability, plus observation of related-product rows.
Original synthesis; public sources only.

## What we found
- People often miss content in a carousel, so it must not be the only place a product appears.
- A cut-off card is the clearest hint that a row scrolls.
- Movement that starts on its own is widely disliked and needs a pause control by WCAG 2.2.2.

## Choices
| Question | Choice + why |
|---|---|
| Scrolling | CSS scroll snap on a native scroller; no drag library |
| Hint | Card width leaves the last card cut off |
| Arrows | Only when there is overflow |
| Autoplay | Not offered |

## Anti-patterns (wild)
1. Autoplay.
2. Infinite loops that hide how many items exist.
3. Dots as the only control.

## A11y pattern
Section with heading, list semantics, native scrolling, arrows with names and aria-disabled.

## Sources
- https://www.nngroup.com/articles/mobile-carousels/
- https://www.nngroup.com/articles/horizontal-scrolling/
- https://www.smashingmagazine.com/2022/04/designing-better-carousel-ux/
- https://www.w3.org/WAI/ARIA/apg/patterns/carousel/
