# Research: review-form

Date: 2026-12-31. Method: web search on star inputs, form errors and review collection.
Original synthesis; public sources only.

## What we found
- The W3C pattern and at least one large marketplace library build star inputs as radio buttons.
- Hover-only stars fail on touch and keyboard.
- A prompt such as "how do you use it" gives more useful reviews than an empty box.

## Choices
| Question | Choice + why |
|---|---|
| Stars | Native radios with visible meaning in words |
| Default | None chosen |
| Required | Stars, text, name; headline is optional |
| Failure | Text kept, message by the button |

## Anti-patterns (wild)
1. Preselected five stars.
2. Losing text on failure.
3. Long mandatory surveys.

## A11y pattern
Fieldset and legend, native radios, described errors, focus to first problem, role=alert for posting failure.

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio-rating/
- https://www.nngroup.com/articles/errors-forms-design-guidelines/
- https://www.w3.org/WAI/WCAG21/Understanding/error-identification.html
