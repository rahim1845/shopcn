# Research: liquid-switch

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
IKEA and Target switch between delivery and pickup with two adjoining buttons. Those that slide a highlight make the change easier to notice.

## States to cover
- default: One option chosen
- disabledOption: Struck through and skipped by the keyboard
- loading: Skeleton with the final height

## Choices
- The front edge runs ahead and the back edge follows, so the drop stretches and snaps together
- A new choice mid-flight simply redirects it
- Resizing places the highlight at once, without motion
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store

## Anti-patterns
1. Showing the choice by color alone with no shape behind it
2. A switch whose options do something at once without saying so
3. Six options squeezed into one row

## A11y pattern
- Real radio buttons in a fieldset with a legend
- Arrow keys move and choose, Tab enters and leaves
- The highlight is decoration; the checked state is native

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/radio/
- https://developer.apple.com/videos/play/wwdc2018/803/
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
