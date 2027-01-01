# Research: liquid-add-to-cart

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Apple, Nike and Allbirds confirm an add with a panel or a bag count far from the button. A count next to the button answers the same question without covering the page.

## States to cover
- default: Full-width button, nothing in the cart yet
- inCart: The drop sits beside the button with the count
- busy: Label changes, more presses are ignored
- error: Count stays as it was and the reason shows below
- soldOut: Muted and not pressable
- loading: Skeleton with the final height

## Choices
- The first item makes the drop pinch off; each further one pulls it in and throws it out again
- Opening a page with items in the cart shows the drop at rest, without the show
- Waits for onAdd: the drop appears only once the item is really in the cart
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Counting up before the server agreed, then quietly counting down
2. Liquid on every button of a page, which turns feedback into noise
3. Hiding the cart link inside an effect with no name

## A11y pattern
- A native button and a native link, separate and in reading order
- The link's name includes the count: Open cart, 2 items
- The count change is announced once through role=status
- The liquid layer is hidden from screen readers

## Sources
- https://css-tricks.com/gooey-effect/
- https://developer.apple.com/videos/play/wwdc2018/803/
- https://www.w3.org/WAI/WCAG22/Understanding/status-messages
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
