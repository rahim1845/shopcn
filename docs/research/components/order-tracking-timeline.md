# Research: order-tracking-timeline

Date: 2026-07-13. Method: tracking-page conventions (carrier + store pages,
public record). Original synthesis.

## Store patterns
- Vertical timeline: ordered → processing → shipped → out for delivery →
  delivered; completed steps checked, current highlighted, future muted;
  each event has a timestamp and optional description; tracking number +
  carrier link nearby.

## Choices
| Question | Choice + why |
|---|---|
| Data | FulfillmentEvent[] from @shopcn/types (chronological) + optional expected steps ahead |
| Semantics | <ol> (ordered by nature); current = aria-current="step"; timestamps in <time> |
| Direction | Newest last (chronological reading order); visual line connects |
| Tracking | trackingNumber + trackingUrl render a labeled external link (rel noopener) |
| Empty | 'Preparing your order' single-step state when no events yet |

## Anti-patterns (wild)
1. Timelines with color-only state (current = blue dot only).
2. Timestamps missing or unformatted ISO strings shown raw.
3. Tracking links opening carriers without noopener.
4. Reverse-chronological confusion (mixed orders across stores).

## A11y pattern
Ordered list; aria-current="step" on the latest event; dots aria-hidden;
text carries state; <time dateTime> for machine-readable stamps.

## Sources
- https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
