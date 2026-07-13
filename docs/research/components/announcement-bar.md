# Research: announcement-bar

Date: 2026-07-13. Method: header-bar conventions from public record.
Original synthesis.

## Store patterns
- Slim bar above the header: shipping thresholds, promos, holiday notices;
  optional link; dismissible ×; persistence via storage is the store's
  choice.

## Choices
| Question | Choice + why |
|---|---|
| Semantics | <aside> region labeled 'Announcement' — supplementary content, NOT role=alert/status (it's present on load, not a dynamic event; announcing on every page load is noise) |
| Dismiss | Optional labeled × button; onDismiss callback — persistence (cookie/localStorage) belongs to the store |
| Link | Optional single href wrapping the message or a trailing CTA |
| Tokens | intent variants like product-badge (neutral/sale) — AA guaranteed |
| Rotation | NO auto-rotating messages (motion + missed content) — documented |

## Anti-patterns (wild)
1. Auto-rotating carousels of announcements.
2. role=alert on static promos (SR spam on every page).
3. Unlabeled dismiss ×.
4. Bars reappearing after dismissal within a session (respect the choice).

## A11y pattern
aside landmark labeled; dismiss button named 'Dismiss announcement'; text
+ optional real link; no live-region abuse.

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/
- https://www.nngroup.com/articles/auto-forwarding/ (rotation harm)
