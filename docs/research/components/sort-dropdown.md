# Research: sort-dropdown

Date: 2026-07-13. Method: listing-sort conventions + native select rationale.
Original synthesis.

## Store patterns
- "Sort by: Featured / Price low-high / Price high-low / Newest / Rating"
  as a compact dropdown top-right of listings. Leaders use native selects
  on mobile (OS picker UX) and either native or custom on desktop.

## Choices
| Question | Choice + why |
|---|---|
| Control | NATIVE <select> — the most robust, keyboard/mobile/SR-correct dropdown that exists; custom listboxes add risk for zero commerce value here |
| Label | Visible "Sort by" label (hideable to sr-only) |
| Data | options: {value,label}[] + controlled value + onChange |
| Announcement | Selection change announces via the re-sorted grid's count; the select itself is natively announced |

## Anti-patterns (wild)
1. Custom dropdowns that break iOS/Android pickers.
2. Unlabeled "Sort" icon buttons.
3. Sort resetting filters (state coupling bug — docs warn).
4. Placeholder-style 'Sort by…' with no current-value display.

## A11y pattern
Native labeled select; that's the whole point.

## Sources
- https://design-system.service.gov.uk/components/select/
- https://www.nngroup.com/articles/drop-down-menus/
- https://baymard.com/blog/current-state-ecommerce-product-page-ux (public)
