# Research: order-history-item

Date: 2026-07-13. Method: account order-list conventions from public record.
Original synthesis.

## Store patterns
- Account order rows: order number, date, status chip, total, item count or
  thumbnails, "View order" action. Status uses semantic coloring + text.

## Choices
| Question | Choice + why |
|---|---|
| Data | Consumes Order; renders number, locale date, status (token-colored text chip via product-badge-like treatment), total, item count, optional thumbnails |
| Action | One stretched link ('View order #1042') to href — same single-interactive rule as cards |
| Status colors | delivered=success, cancelled/refunded=muted, shipped/processing=neutral, all with text |
| Element | <li> for account lists (parent owns <ul>) |

## Anti-patterns (wild)
1. Status by color chip alone.
2. Rows with 3 competing links (number, thumbnail, button).
3. Raw ISO dates.
4. Total recomputed client-side.

## A11y pattern
List item + article; heading = order number; one stretched link named
'View order #N'; <time> dates; status as text.

## Sources
- https://www.nngroup.com/articles/cards-component/ (single-link rows)
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
