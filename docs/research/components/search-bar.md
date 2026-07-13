# Research: search-bar

Date: 2026-07-13. Method: site-search conventions from public research
(NN/g site search, Baymard public) + native search semantics. Original
synthesis.

## Store patterns
- Header search: input with placeholder ("Search products"), submit icon
  button, clear (×) once text exists; mobile collapses to an icon opening
  the field. Suggestions/autocomplete on leaders.
- Public research: search users convert ~2× browsers; a visible field beats
  icon-only on desktop.

## Choices
| Question | Choice + why |
|---|---|
| Scope | v1 = the FORM (input + submit + clear + busy). Suggestion dropdowns are an APG combobox — a separate, heavy pattern; whenNotToUse points forward |
| Semantics | <form role=search> + labeled input[type=search] + named submit/clear buttons |
| Clear | Rendered only when text exists; returns focus to the input |
| Submit | Native form submit (Enter works); empty queries blocked |
| Busy | `searching` renders a polite announcement, input stays editable |

## Anti-patterns (wild)
1. Icon-only search with no accessible name.
2. Clear button that drops focus to body.
3. Search that does nothing on Enter (JS-only click handlers).
4. Placeholder as the only label.

## A11y pattern
role=search landmark; label (visually hidden ok) + input type=search;
clear/submit named; announcements via role=status.

## Sources
- https://www.nngroup.com/articles/search-visible-and-simple/
- https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/search.html
- https://baymard.com/blog/current-state-ecommerce-product-page-ux (public)
