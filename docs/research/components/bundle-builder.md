# Research: bundle-builder

Date: 2026-12-31. Method: web search on bundle tools and retail bundling guides, plus observation of "bought together" blocks.
Original synthesis; public sources only.

## What we found
- The common shape is a checkbox per product, a running total and one button.
- Trust depends on showing each price and the exact variant.
- Failures usually come from adding items one by one and stopping halfway.

## Choices
| Question | Choice + why |
|---|---|
| Selection | Native checkboxes, ticked by default but always visible and easy to untick |
| Main product | Locked on and labelled |
| Discount | One simple rule: percent off from N items; anything richer belongs on the server |
| Adding | One callback with all variants |

## Anti-patterns (wild)
1. Extras added without consent.
2. Totals without item prices.
3. Partial adds reported as success.

## A11y pattern
Checkbox inside a label per row, status region for the total, second status for the result.

## Sources
- https://www.shopify.com/retail/bundling-for-retail
- https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/
- https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html
