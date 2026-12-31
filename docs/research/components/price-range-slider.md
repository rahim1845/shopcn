# Research: price-range-slider

Date: 2026-12-31. Method: web search on slider usability studies, filter design and the two-thumb slider pattern.
Original synthesis; public sources only.

## What we found
- Published testing shows many people misread or struggle with two-handle sliders, so text fields must always sit next to them.
- A small chart of product counts helps people avoid empty ranges.
- Filters that refresh while dragging feel broken; waiting for release fixes it.

## Choices
| Question | Choice + why |
|---|---|
| Exact amounts | From and To boxes are always there, never optional |
| When it fires | On release, blur or Enter |
| Bounds | min and max come from the actual product list |
| Skewed prices | Linear scale for now; a store with a few very expensive items should set max near where most products end |

## Anti-patterns (wild)
1. Slider without inputs.
2. Live reload on every pixel.
3. Bounds far outside real prices.

## A11y pattern
Two native range inputs overlaid; pointer events only on the thumbs; aria-valuetext holds the formatted price; focus ring per thumb.

## Sources
- https://baymard.com/blog/slider-interfaces
- https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/
- https://www.smashingmagazine.com/2021/07/frustrating-design-patterns-broken-frozen-filters/
