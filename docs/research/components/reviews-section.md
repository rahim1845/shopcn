# Research: reviews-section

Date: 2026-07-13. Method: review-section conventions from public record
(Amazon, Sephora patterns are extensively documented publicly) + NN/g on
social proof. Original synthesis.

## Store patterns
- Anatomy converges: summary block (big average + stars + total count +
  per-star distribution bars that filter) → list of reviews (rating, title,
  body, author, date, sometimes "verified purchase") → load more.
- Distribution bars double as filters on leaders (Amazon); v1 renders them
  as meters with optional onFilter callback.
- Empty state invites the first review instead of showing zeros.

## Choices
| Question | Choice + why |
|---|---|
| Data | New Review type is NOT added to @shopcn/types yet — component defines a local `Review` interface; promoting it to the shared types is flagged for founder (type additions are §7-adjacent) |
| Summary | Average + rating-stars + count + distribution meters (role=meter equivalent via progressbar semantics) |
| Filtering | Optional `onFilterByRating(stars)` — bars become buttons only when the callback exists |
| List | <ul>; each review an <article> with heading (title), stars, meta, body |
| Pagination | `onLoadMore` + hasMore (defer to pagination-load-more pattern) |
| Empty | "No reviews yet" + optional write-review CTA slot |
| Dates | ISO string in, locale-formatted out (Intl.DateTimeFormat) |

## Anti-patterns (wild)
1. Zero-star summary for review-less products.
2. Distribution bars with no text counts (color/length only).
3. Reviews in divs with no heading structure (unscannable for SR).
4. Client-side truncation that hides the only negative content (dark pattern).

## A11y pattern
Section labeled "Reviews"; summary numbers as text; distribution rows:
button-or-text + visually paired count + sr sentence ("5 stars: 89 reviews");
each review an article with h-level title; load-more announces via the
list's aria-live off — pagination-load-more handles its own announcement.

## Sources
- https://www.nngroup.com/articles/customer-reviews/ (public)
- https://baymard.com/blog/current-state-ecommerce-product-page-ux (public)
- https://www.w3.org/WAI/ARIA/apg/patterns/meter/
