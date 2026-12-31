# Research: image-compare

Date: 2026-12-31. Method: web search on comparison sliders and slider semantics, plus observation of beauty, cleaning and restoration stores.
Original synthesis; public sources only.

## What we found
- Most comparison widgets are custom drag code that ignores the keyboard. The most robust public example swaps that for a native range input laid over the picture.
- A press anywhere should count. A small grip as the only target is hard on phones.
- The effect only works when both photos share angle, crop and light.

## Choices
| Question | Choice + why |
|---|---|
| Input | Native range input covering the picture: mouse, touch and keyboard for free |
| Reveal | clip-path on the top photo, so neither image is resized while dragging |
| Labels | Text chips on both sides; fade when their side is almost covered |
| RTL | Not mirrored; the photo itself has no reading direction |

## Anti-patterns (wild)
1. Hover-only dividers that never stay put.
2. Tiny grips as the only drag target.
3. Mismatched photos that make the comparison meaningless.

## A11y pattern
Range input with an accessible name and aria-valuetext; both images keep their alt text; focus ring on the grip.

## Sources
- https://cloudfour.com/thinks/building-an-accessible-image-comparison-web-component/
- https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/slider_role
- https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements
