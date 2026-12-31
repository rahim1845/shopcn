# Research: sticky-buy-bar

Date: 2026-12-31. Method: web search on WCAG 2.2 focus rules and sticky elements, plus observation of phone product pages.
Original synthesis; public sources only.

## What we found
- WCAG 2.2 (2.4.11) says a focused element must not be completely hidden by sticky content.
- Sticky parts are useful when small and when they do not repeat what is already visible.
- Bars that silently add a default size cause wrong orders.

## Choices
| Question | Choice + why |
|---|---|
| When | IntersectionObserver on the real buy area |
| Without a size | Button leads back to the options |
| Focus | scroll-padding-bottom equal to the bar |
| Hidden | inert, not just moved away |

## Anti-patterns (wild)
1. Two buy buttons at once.
2. Default size added silently.
3. Bar covering focused fields.

## A11y pattern
Named region, inert when hidden, scroll-padding while shown, reused add-to-cart button with its own announcements.

## Sources
- https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum
- https://www.nngroup.com/articles/sticky-headers/
- https://baymard.com/blog/current-state-ecommerce-product-page-ux
