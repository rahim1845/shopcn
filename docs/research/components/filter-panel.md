# Research: filter-panel

Date: 2026-07-13. Method: faceted-filter conventions from public research
(NN/g filters, Baymard public) + disclosure pattern. Original synthesis.

## Store patterns
- Sidebar (desktop) of collapsible groups (Category, Size, Color, Price);
  checkboxes with result counts per value; applied filters as removable
  chips + "Clear all"; mobile: drawer/sheet with the same content.
- Counts per option prevent zero-result dead ends; applying shows immediately
  or via an Apply button (immediate wins on desktop in public research).

## Choices
| Question | Choice + why |
|---|---|
| Structure | groups: {id, label, options: {value, label, count?}}[]; controlled `selected` map + onChange |
| Groups | Collapsible via disclosure buttons (aria-expanded), default open |
| Options | Native checkboxes with visible labels + muted counts |
| Applied | Chips row with per-chip labeled remove + Clear all (rendered when anything selected) |
| Zero-count | Options stay visible, muted count 0 (show-don't-hide, consistent with variant-selector) |
| Apply timing | Immediate onChange; stores wanting batch-apply wrap it |

## Anti-patterns (wild)
1. Filters hiding zero-count options (users can't tell filtered-out from nonexistent).
2. Applied filters with no removal chips (buried in groups).
3. Div-checkboxes without form semantics.
4. Auto-collapsing groups the user opened.

## A11y pattern
Groups as disclosure buttons (aria-expanded/controls) over fieldset-like
checkbox lists; chips named 'Remove filter: {label}'; count changes announced
by the grid's result count, not per-checkbox.

## Sources
- https://www.nngroup.com/articles/filters-vs-facets/
- https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
