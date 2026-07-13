# Research: category-card

Date: 2026-07-13. Method: category-tile conventions + product-card research
(stretched link). Original synthesis.

## Store patterns
- Homepage/collection tiles: image + category name (+ optional count),
  whole tile clickable. Same stretched-link needs as product-card, simpler
  content.

## Choices
| Question | Choice + why |
|---|---|
| Structure | Image box (reserved aspect, wider than product cards: 4/3) + name + optional product count; ONE stretched link named by the category |
| Overlay | Optional text-on-image variant with a contrast scrim (docs warn: test contrast) — v1 default is text below image |
| Data | {label, href, image?, count?} — no shared type needed (navigation, not commerce data) |

## Anti-patterns (wild)
1. Text baked into images (unreadable, untranslatable).
2. Nested links (tile + 'Shop now' both clickable separately).
3. No reserved aspect (grid CLS).

## A11y pattern
article + heading + stretched link named by the category label; image alt
can be empty when the label carries the meaning (decorative imagery).

## Sources
- https://www.nngroup.com/articles/cards-component/
- https://polaris.shopify.com/components
