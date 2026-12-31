# Research: slide-to-confirm

Date: 2026-12-31. Method: web search on WCAG 2.2 dragging rules and confirmation patterns, plus observation of ride, courier and payment apps.
Original synthesis; public sources only.

## What we found
- Apps use a slide for costly steps because it cannot happen by accident, unlike a tap.
- WCAG 2.2 (2.5.7) requires a way to do the same thing without dragging.
- A confirmation helps only when it states the consequence and appears rarely.

## Choices
| Question | Choice + why |
|---|---|
| Without dragging | Press once to arm, press again to confirm; same handle, works by keyboard |
| Threshold | 92% of the track, so a shaky finish still counts |
| Consequence | The label carries the amount; docs ask for it |
| Failure | Promise rejection resets the handle and shows text |

## Anti-patterns (wild)
1. Drag-only controls.
2. Vague "Slide to continue" labels.
3. Confirming everything, which trains people to ignore it.

## A11y pattern
Native button as the handle, role=status for the phases, aria-disabled while busy, no motion when reduced motion is on.

## Sources
- https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements
- https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html
- https://www.nngroup.com/articles/confirmation-dialog/
