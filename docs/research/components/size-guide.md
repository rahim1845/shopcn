# Research: size-guide

Date: 2026-12-31. Method: web search on apparel sizing usability and dialog semantics.
Original synthesis; public sources only.

## What we found
- Poor size information is a major reason for leaving apparel pages and for returns.
- Shoppers look for the guide next to the size options.
- Many stores still ship charts as images in one unit only.

## Choices
| Question | Choice + why |
|---|---|
| Where | Trigger link meant for the size label row |
| Container | Dialog, so the page state survives; bottom sheet on phones |
| Units | Switch in the dialog; stored in cm, converted on screen |
| Shortcut | Optional: choose the size straight from the table |

## Anti-patterns (wild)
1. Image charts.
2. New page or tab.
3. One chart for all products.

## A11y pattern
Radix dialog for focus handling; table with scoped headers; aria-pressed unit buttons; keyboard-scrollable table region.

## Sources
- https://baymard.com/blog/apparel-size-information
- https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- https://www.w3.org/WAI/tutorials/tables/two-headers/
