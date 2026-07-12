# Research: wishlist-toggle

Date: 2026-07-13. Method: APG button (toggle) spec + wishlist conventions
from public record. Original synthesis.

## Store patterns
- Heart icon on cards (image corner) and PDPs (next to add-to-cart);
  filled = saved. Often optimistic (instant flip, revert on failure).
  Anonymous users: prompt to sign in or store locally.

## Choices
| Question | Choice + why |
|---|---|
| Pattern | APG toggle button: aria-pressed, STABLE accessible name ("Save Product X") — the name never flips with state (SR double-signal confusion); pressed state carries the meaning |
| Optimistic | Yes: flips instantly, calls onToggle(saved); rejection reverts + announces failure |
| Icon | Inline SVG heart (outline/filled), aria-hidden; visible text optional (`showLabel`) — icon-only keeps the name via aria-label |
| Placement | Standalone control — NEVER nested inside product-card's link (card v1 deliberately excludes it; use beside cards or on PDPs) |
| Announcement | role=status announces "Saved"/"Removed" politely |

## Anti-patterns (wild)
1. Heart button inside the card's anchor (nested interactive).
2. Accessible name flipping with state + aria-pressed (double signal).
3. No feedback on failure after optimistic flip (silent unsave).
4. Color-only filled/unfilled distinction with no pressed semantics.

## A11y pattern (APG Toggle Button)
button with aria-pressed reflecting saved; stable name; polite status
announcements; focus-visible ring; icon aria-hidden.

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/button/
- https://www.nngroup.com/articles/wishlist-or-favorites/ (public)
- https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html
