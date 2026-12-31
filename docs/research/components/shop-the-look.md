# Research: shop-the-look

Date: 2026-12-31. Method: web search on shoppable images plus a published design case study.
Original synthesis; public sources only.

## What we found
- Guides agree on few markers (about six at most, vendor opinion rather than a study).
- Keeping people on the photo for the first press lets them look at several items.
- Small dots are hard to press; the hit area has to be larger than the drawing.

## Choices
| Question | Choice + why |
|---|---|
| First press | Opens a card inside the photo instead of leaving the page |
| Card position | Top or bottom of the photo, away from the marker, so it never overflows on phones |
| Without the photo | A list of the same products as links |
| Hit area | 44px around a 24px dot |

## Anti-patterns (wild)
1. Hover-only cards.
2. Crowded photos.
3. Dots with no names for screen readers.

## A11y pattern
Disclosure buttons for markers; list as the equal alternative; Escape and outside press close the card.

## Sources
- https://www.publitas.com/interactive-media-shoppable-images-and-videos/
- https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
