# Research: rating-stars

Date: 2026-07-13. Method: rating display conventions from public record +
accessible-rating writeups. Original synthesis.

## Store patterns
- Display: 5 glyphs (full/half/empty) + count "(128)"; often a link to the
  reviews section. Amazon adds average text "4.6 out of 5".
- Zero reviews: leaders HIDE stars (showing 0 stars reads as a terrible
  product, not an unrated one) — same rule product-card already encodes.

## Choices
| Question | Choice + why |
|---|---|
| Scope | Display-only in v1; rating INPUT (radio group) belongs to reviews-section's form (deferred; whenNotToUse entry) |
| Glyphs | Unicode stars with partial fill via clipped overlay (no icon dep); glyphs aria-hidden |
| Text alternative | sr-only "Rated 4.6 out of 5" + visible "(128)" count; `showAverage` prop for Amazon-style visible text |
| Zero | Renders nothing by default (rule inherited from product-card research); `zeroState="text"` renders "No reviews yet" |
| Link | Optional href wraps count → jumps to reviews section |
| Precision | Rounds to halves visually; exact average in the text alternative |

## Anti-patterns (wild)
1. Zero stars for unrated products.
2. Star glyphs announced literally ("star star star star star").
3. Rating conveyed by color/fill alone with no text.
4. Fake precision (4.6321 stars visually).

## A11y pattern
Decorative glyph row (aria-hidden) + sr-only sentence; count as plain text
or link. No widget roles — it's content, not a control.

## Sources
- https://www.w3.org/WAI/tutorials/images/textual/ (text alternatives)
- https://www.nngroup.com/articles/star-rating/ (public)
- https://baymard.com/blog/current-state-ecommerce-product-page-ux (public)
