# Research: product-gallery

Date: 2026-07-13. Method: public teardowns of PDP galleries + APG
tabs/carousel guidance. Original synthesis.

## Store patterns
- Amazon/Nike/ASOS PDP: large main image + thumbnail strip (below or beside);
  clicking/focusing a thumbnail swaps the main image; selected thumbnail gets
  a border. Mobile: swipeable main image with dot/thumb indicators.
- Variant selection swaps gallery imagery (variation-aware imagery is a
  documented gap on 54% of sites — Baymard public).

## Choices
| Question | Choice + why |
|---|---|
| Pattern | Thumbnails as a **tablist** (APG tabs): thumbnails = tabs, main image = tabpanel — the semantics screen readers already know; carousels test worse |
| Keyboard | Arrow keys move between thumbnails with automatic activation; roving tabindex |
| Variant image | `activeImageSrc` prop lets variant-selector drive the shown image without owning gallery state |
| Zoom | Out of scope v1 (whenNotToUse: link out or use a lightbox lib) |
| CLS | Main image box reserves aspect ratio (default 4/5, prop) |
| Single image | No thumbnails rendered — just the image |

## Anti-patterns (wild)
1. Thumbnails as bare divs with click handlers (no keyboard, no roles).
2. Main image alt="" while being the only product visual.
3. Auto-rotating galleries (motion + control loss).
4. Layout shift as each image loads.

## A11y pattern (APG Tabs)
role=tablist on the strip, role=tab per thumbnail (aria-selected, roving
tabindex, arrow keys + Home/End), role=tabpanel on the main image region,
labeled by the selected tab; images keep their own alt text.

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
- https://baymard.com/blog/color-and-variation-searches (public)
- https://www.nngroup.com/articles/product-page-design/
