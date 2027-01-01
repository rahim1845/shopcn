# Research: swipe-stack

Date: 2027-01-01. Method: web search for the sources below, plus general knowledge of how the named stores work. The stores were not opened again for this note.
Original synthesis; public sources only.

## What we found
Fashion apps have used swiping to learn taste. The ones that last pair it with buttons and an undo.

## States to cover
- default: One card in front, two behind
- empty: Nothing left, with a way to start again
- loading: Skeleton card and buttons

## Choices
- A quick flick counts as much as a long drag: it looks at where the card would land
- Letting go early springs it back with the speed it had
- Undo brings the last card back and reports it
- `intensity` is calm by default; `bold` goes further and bounces more, and IntensityProvider sets it for the whole store
- With intensity `none`, or a system set to less motion, everything works the same and nothing moves

## Anti-patterns
1. Swiping as the only way
2. No undo after a slip
3. Buying on swipe

## A11y pattern
- Buttons do everything the swipe does, as WCAG 2.5.7 asks
- Cards behind are skipped by keyboard and screen readers
- Each choice and the next product are announced

## Sources
- https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements
- https://developer.apple.com/videos/play/wwdc2018/803/
- https://www.w3.org/WAI/WCAG22/Understanding/status-messages
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
