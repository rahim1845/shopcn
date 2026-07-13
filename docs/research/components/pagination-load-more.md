# Research: pagination-load-more

Date: 2026-07-13. Method: NN/g infinite-scroll/load-more research + listing
conventions. Original synthesis.

## Store patterns
- "Load more" button + progress text ("Showing 24 of 96") is the public
  research favorite for commerce listings: user control (vs infinite scroll
  footer-trap) + lighter than numbered pages for browsing.
- After loading, focus/announcement matters: SR users need to know items
  arrived.

## Choices
| Question | Choice + why |
|---|---|
| Pattern | Load-more button + progress text + polite announcement ("24 more products loaded"); numbered pagination out of scope (whenNotToUse) |
| Progress | "Showing X of Y" text + optional progressbar-free meter (text is enough) |
| Busy | aria-disabled while loading, label swap ("Loading…") |
| Done | Button disappears when all loaded; progress text remains |
| Focus | Stays on the button (still under focus after re-render) — natural next action is loading more |

## Anti-patterns (wild)
1. Infinite scroll with unreachable footers.
2. Silent item appends (SR users unaware).
3. Load-more resetting scroll position.
4. No progress context (how much more is there?).

## A11y pattern
Named button; aria-disabled busy; role=status announces appended counts;
progress as real text.

## Sources
- https://www.nngroup.com/articles/infinite-scrolling/
- https://baymard.com/blog/current-state-ecommerce-product-page-ux (public)
