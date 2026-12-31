# Research: delivery-estimate

Date: 2026-12-31. Method: web search on delivery dates versus shipping speed, plus observation of large retailers.
Original synthesis; public sources only.

## What we found
- Published testing found that shoppers want the arrival day; speeds force them to add processing time, weekends and cutoffs themselves.
- A date is only useful when the destination is visible and easy to change.
- The same date has to appear again in checkout.

## Choices
| Question | Choice + why |
|---|---|
| What is shown | Weekday plus date, or a range |
| Who computes it | The store; the component has no calendar logic |
| After the cutoff | The date is withdrawn |
| Other address | Postal code only, in place |

## Anti-patterns (wild)
1. Speeds instead of dates.
2. Dates with no destination.
3. Fake cutoff clocks.

## A11y pattern
Status region for the date, labelled form with autocomplete=postal-code, alert for errors, focus moved in and back.

## Sources
- https://baymard.com/blog/shipping-speed-vs-delivery-date
- https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html
- https://www.w3.org/WAI/WCAG21/Understanding/identify-input-purpose.html
