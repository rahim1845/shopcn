# Research: product-grid

Date: 2026-07-13. Method: listing-page conventions from public record +
product-card research (2026-07-12). Original synthesis.

## Store patterns
- Grids: 2 columns mobile, 3-4 desktop; consistent card heights via fixed
  image aspect; skeleton grids during load; result count above ("128
  products"); empty state with reset-filters guidance when filtered to zero.

## Choices
| Question | Choice + why |
|---|---|
| Composition | Renders product-card per item inside a labeled <ul> — grid owns layout + collection states only |
| Columns | Prop with sane default (2/3 responsive), CSS grid |
| Skeletons | `loading` + `skeletonCount` renders card skeletons (CLS-safe) |
| Empty | Message + optional action slot (e.g. clear-filters button from filter-panel) |
| Count | Optional `totalCount` renders "N products" tied to the grid via aria |
| Pagination | Out of scope — pairs with pagination-load-more below it |

## Anti-patterns (wild)
1. Grid jumps as images load (no reserved aspect — solved by product-card).
2. Empty filtered state with no way out.
3. Cards as table markup or bare divs (list semantics lost).
4. Infinite scroll with no way to reach the footer (deferred to pagination-load-more research).

## A11y pattern
<ul> with aria-label ("Products"); one <li> per card; result count as text;
empty state as plain content. Cards carry their own semantics.

## Sources
- https://baymard.com/blog/current-state-ecommerce-product-page-ux (public)
- https://www.nngroup.com/articles/item-list-view-all/ (public)
- https://polaris.shopify.com/components (resource list conventions)
