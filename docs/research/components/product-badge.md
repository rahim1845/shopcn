# Research: product-badge

Date: 2026-07-13. Method: listing-grid badge conventions from public record +
WCAG use-of-color guidance. Original synthesis.

## Store patterns
- "New", "-30%", "Best seller", "Sold out", "Low stock" chips overlaid on
  product imagery or inline near titles (Amazon "Best Seller" flag, ASOS
  "New in", Nike "Just In"/"Sold Out").
- Semantic coloring is common (red sale, neutral new) but leaders always pair
  color WITH text.

## Choices
| Question | Choice + why |
|---|---|
| Variants | `intent`: neutral (new/info), sale (uses --price-sale), success (back in stock), warning (low stock) — token-driven so themes restyle them |
| Content | Text required — never an icon/color-only badge |
| Semantics | Plain <span>; badges are descriptive, not interactive; sr text equals visible text (no extra announcement gymnastics) |
| Placement | Consumer positions it (product-card already has an overlay slot); component is position-agnostic |

## Anti-patterns (wild)
1. Color-only sale indicators (WCAG 1.4.1 failure).
2. Badges as buttons (fake interactivity, focus noise).
3. A wall of badges per card (signal dilution) — docs advise ≤2.
4. ALL-CAPS via text transform with letter-spacing that breaks SR word parsing (rare but real).

## A11y pattern
Static text in a span; contrast comes from token pairs (badge bg/fg both from
the theme, AA-audited); no role needed.

## Sources
- https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html
- https://baymard.com/learn/checkout-flow-ux-optimization (public, labeling)
- https://polaris.shopify.com/components (badge conventions)
