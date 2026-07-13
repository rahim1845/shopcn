# Research: payment-method-selector

Date: 2026-07-13. Method: checkout payment-step conventions (public guides).
Original synthesis. UI ONLY per brief §2 — no payment processing logic ever.

## Store patterns
- Radio list/cards of methods: card, wallet(s), PayPal, cash-on-delivery,
  bank transfer; selected method expands a detail area (card fields render
  INSIDE the selected option — but those fields belong to the PSP's
  elements, not to us).

## Choices
| Question | Choice + why |
|---|---|
| Scope | Selection UI only: which method is chosen. The `detail` slot per method renders consumer/PSP content (Stripe Elements etc.) — this component NEVER touches card numbers (brief §2) |
| Semantics | Native radios in fieldset/legend, same rationale as shipping-method-selector |
| Data | methods: {id, label, description?, icon?, detail?}[] — no payment types in @shopcn/types (PSP-specific by nature) |
| Expansion | Selected method's detail region rendered below it, linked via aria-controls-free natural DOM order |
| Icons | Optional consumer-provided node, aria-hidden (brand marks are decorative next to the label text) |

## Anti-patterns (wild)
1. Card number fields hand-rolled into the selector (PCI scope explosion) — the component structurally prevents this by owning no inputs.
2. Icon-only method options (unlabeled brand logos).
3. Custom div-radios.
4. Selected method's fields rendered far from the option (context break).

## A11y pattern
fieldset + legend ("Payment method"); native radios; detail content follows
the selected radio in DOM order; icons aria-hidden.

## Sources
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://design-system.service.gov.uk/components/radios/ (conditional reveal pattern)
- https://stripe.com/docs/payments/elements (PSP-owned fields boundary)
