# Research: product-card

Date: 2026-07-12. Method: public teardowns of major store listing grids +
open design systems (Polaris resource lists, Material cards). Original
synthesis.

## Store patterns
- **ASOS/Zara/Nike grids** — image dominates (4:5 portrait in fashion),
  title 1–2 lines clamped, price under title, sale = struck + colored,
  badge chip ("New", "-30%") overlaid on image corner, rating stars +
  count where reviews exist, whole card clickable, hover swaps to second
  image (desktop).
- **Amazon** — denser: title clamped 2 lines, rating + count prominent,
  price with sale treatment, badges inline ("Best Seller").
- **Etsy** — seller/vendor line under title.

## Open design systems
- **Polaris** (resource item/card): one primary action = the card link;
  secondary actions kept OUT of the card link's hit area.
- **Material/Carbon cards**: whole-card link pattern → a single anchor
  wrapping/covering, avoid nested interactive elements inside anchors.

## Choices
| Question | Choice + why |
|---|---|
| Click target | Whole card clickable via ONE `<a>` (stretched-link pattern: absolutely-positioned overlay), never nested links/buttons inside the anchor — invalid HTML + SR chaos |
| Accessible name | Anchor labeled by product title (not "card" or image alt) |
| Image | `featuredImage ?? images[0]`; fixed aspect box so grids don't reflow (CLS); alt from Image.alt |
| Sale | delegate to `price` component (consistency; one a11y implementation) |
| OOS | "Out of stock" overlay text + muted image; card stays visible & linkable (PDP may offer notify-me) |
| Rating | stars + "(count)"; hidden entirely when count = 0 (0 stars reads as terrible, not unrated) |
| Badge | optional chip (e.g. "New") — text, not color-only |
| Skeleton | image box + 2 text lines; aria-hidden |

## Anti-patterns (wild)
1. Nested interactive elements (wishlist button inside the product link).
2. 0-review products showing zero stars.
3. Image-only link with alt="" — unlabeled link for SR.
4. Layout shift when images load (no reserved aspect box).
5. Sale price color-only (delegated fix to price component).

## A11y pattern
Card = `<article>` with heading; one link (stretched) named by the title;
decorative overlays aria-hidden; rating gets a text alternative
("4.6 out of 5, 128 reviews").

## Sources
- https://polaris.shopify.com/components (resource/card docs)
- https://baymard.com/blog/current-state-ecommerce-product-page-ux (public)
- https://baymard.com/blog/color-and-variation-searches (public)
- https://www.nngroup.com/articles/cards-component/
