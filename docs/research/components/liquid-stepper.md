# Research: liquid-stepper

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Most stores pair minus and plus with a field. Amazon uses a menu on some products, which is slower for one or two more.

## States to cover
- default: A number between two buttons
- limit: Plus is dimmed; pressing it says how many there are
- disabled: Dimmed and not focusable
- loading: Skeleton with the final size

## Choices
- The pressed side stretches outward and springs back
- At a limit it only shivers, and the note explains why
- Typing is corrected to the allowed range on Enter or leaving
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Blocking typing, so twenty needs twenty presses
2. Stopping at the stock limit without saying why
3. Buttons under 24 pixels

## A11y pattern
- Spinbutton keys: arrows, Home and End
- Both buttons are named; a limit uses aria-disabled so focus stays
- The limit note is announced through role=status

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
- https://css-tricks.com/gooey-effect/
- https://developer.apple.com/videos/play/wwdc2018/803/
- https://www.w3.org/WAI/WCAG22/Understanding/status-messages
