# Research: cart-toast

Date: 2026-12-31. Method: web search on toast accessibility: independent specialists, two design systems and WCAG.
Original synthesis; public sources only.

## What we found
- Specialists agree on a polite status region and on leaving focus alone.
- Actions inside a disappearing message are the risky part: it must pause, and the action must exist elsewhere.
- Some design systems avoid toasts completely for this reason.

## Choices
| Question | Choice + why |
|---|---|
| Time | 8 seconds, paused on hover, focus and hidden tabs, with a two-second minimum afterwards |
| How many | One; a new add replaces it |
| Undo | Optional callback; the cart offers the same removal |
| Errors | Not supported here on purpose |

## Anti-patterns (wild)
1. Very short timers.
2. Focus stealing.
3. Stacked toasts.

## A11y pattern
Always-mounted role=status holding the sentence; the visible card is separate so its buttons are not read out.

## Sources
- https://www.scottohara.me/blog/2019/07/08/a-toast-to-a11y-toasts.html
- https://adrianroselli.com/2020/01/defining-toast-messages.html
- https://primer.style/accessibility/toasts
- https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable
