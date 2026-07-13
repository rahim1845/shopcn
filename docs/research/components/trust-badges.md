# Research: trust-badges

Date: 2026-07-13. Method: trust-signal research from public sources (Baymard
public summaries on perceived security, NN/g credibility). Original synthesis.

## Store patterns
- Near add-to-cart/checkout: guarantees ("30-day returns", "Free shipping
  over $75", "Secure checkout"), payment marks, SSL seals. Public research:
  perceived security is mostly VISUAL reassurance; specific concrete claims
  beat vague shields.

## Choices
| Question | Choice + why |
|---|---|
| Content | items: {id, label, description?, icon?} — text REQUIRED; icons decorative consumer nodes (no baked-in fake seals/payment marks — same trademark rule as express-checkout) |
| Layout | Horizontal row (buy box) or stacked list (footer) via `orientation` |
| Semantics | <ul> of static items; no fake links | 
| Honesty | Docs: only claim what's true (returns window, guarantees) — false trust claims are legal exposure |

## Anti-patterns (wild)
1. Fake/unearned security seals (legal + trust risk).
2. Vague "100% secure" with no concrete policy.
3. Trust badges as broken links.
4. Icon-only marks with no text.

## A11y pattern
Plain list; icons aria-hidden; labels as text; optional description as
secondary text.

## Sources
- https://baymard.com/blog/perceived-security-of-payment-form (public)
- https://www.nngroup.com/articles/trustworthy-design/
