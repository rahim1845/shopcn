# Research: breadcrumbs

Date: 2026-07-13. Method: APG breadcrumb example + commerce IA conventions.
Original synthesis.

## Store patterns
- Home / Category / Subcategory / Product on PDPs and category pages;
  current page unlinked; mobile often truncates to the parent only.

## Choices
| Question | Choice + why |
|---|---|
| Semantics | <nav aria-label="Breadcrumb"> + <ol>; current item aria-current="page", unlinked (APG example verbatim) |
| Separators | CSS/aria-hidden glyphs — never inside link text |
| Data | items: {label, href?}[]; last item current by position |
| Truncation | Optional maxVisible collapses middle items to an ellipsis (still in DOM for SR via sr-only list? v1: simple visual collapse with title) — keep v1 simple: no truncation, note in docs |

## Anti-patterns (wild)
1. Separators read aloud ("Home slash Shoes slash…").
2. Current page as a self-link.
3. Divs with chevrons instead of nav/list semantics.

## A11y pattern (APG Breadcrumb)
nav landmark labeled Breadcrumb; ordered list; aria-current="page" on the
last item; separators aria-hidden.

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/
- https://www.nngroup.com/articles/breadcrumbs/
