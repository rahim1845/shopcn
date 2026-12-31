# Research: sale-countdown

Date: 2026-12-31. Method: web search on countdown rules, enforcement cases and timer semantics.
Original synthesis; public sources only.

## What we found
- The UK competition regulator has acted against stores whose countdowns ended without the price changing. Similar consumer rules exist in the EU and US.
- Shoppers distrust timers that reset on reload.
- Screen readers treat a ticking live region as endless speech, so updates must be silent.

## Choices
| Question | Choice + why |
|---|---|
| Deadline | One absolute ISO time; no "15 minutes from now" option on purpose |
| At zero | Offer shown as over and onEnd fires once |
| Reading it | Written end time under the clock and as the timer name |
| Server render | Dashes until the browser clock is known |

## Anti-patterns (wild)
1. Evergreen timers per visitor.
2. Price unchanged after zero.
3. aria-live on the ticking digits.

## A11y pattern
role=timer, aria-live off, labelled with the end time; <time> for the date; reduced motion respected.

## Sources
- https://www.gov.uk/government/collections/online-choice-architecture-work
- https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/timer_role
- https://www.nngroup.com/articles/scarcity-principle-ux/
