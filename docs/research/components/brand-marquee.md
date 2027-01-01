# Research: brand-marquee

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Multi-brand stores such as ASOS list brands in still rows; landing pages prefer moving ones. Few of the moving ones can be stopped.

## States to cover
- default: Moving slowly
- links: Names lead to brand pages; focus stops the strip
- loading: Row of skeletons

## Choices
- Slows down smoothly under the pointer and speeds up after
- Works only while it is on screen
- Bold also runs faster while the page scrolls
- With less motion it is a still, wrapped list
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store

## Anti-patterns
1. Sales or delivery terms in a moving line
2. No way to stop it
3. Repeating the copies to screen readers

## A11y pattern
- Has a stop button, as WCAG 2.2.2 asks
- Screen readers and Tab meet each brand once
- Focus brings the links into view and holds the strip

## Sources
- https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
- https://developer.apple.com/videos/play/wwdc2018/803/
