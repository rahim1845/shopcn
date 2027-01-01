# Research: liquid-shipping-bar

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Gymshark, Allbirds and many smaller stores place a bar on top of the cart. The good ones state the missing amount in words; the weak ones show only a bar.

## States to cover
- default: Partly filled, with the missing amount above
- almost: Nearly full; the message shows a small amount
- unlocked: Full, in the success color, with a short splash on crossing
- loading: Skeleton with the final height

## Choices
- The level follows a spring and the surface leans with the change
- Crossing the threshold splashes once and is announced once
- Two different currencies, or a threshold of zero, show nothing
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Counting the amount before discounts, then taking the reward back at checkout
2. A bar without the amount in words
3. Waves that never stop, pulling eyes away from checkout

## A11y pattern
- role=progressbar named by the message above it
- The message carries the same information as the picture
- The unlock is announced through role=status

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/meter/
- https://developer.apple.com/videos/play/wwdc2018/803/
- https://www.w3.org/WAI/WCAG22/Understanding/status-messages
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
