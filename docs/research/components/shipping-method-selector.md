# Research: shipping-method-selector

Date: 2026-07-13. Method: checkout shipping-step conventions (public
guides) + APG radio group (from variant-selector research). Original
synthesis.

## Store patterns
- Radio list of methods: name, delivery promise ("2–4 business days" or a
  date), price ("Free" when zero). Cheapest or fastest preselected by the
  store's policy. Prices right-aligned.
- Surprise: methods appearing AFTER address entry — component must handle
  an "enter address first" empty state.

## Choices
| Question | Choice + why |
|---|---|
| Semantics | Native radio inputs in a fieldset/legend (forms → native inputs beat ARIA re-creation; APG radio applies to custom widgets only) |
| Data | ShippingMethod[] from @shopcn/types + selectedId + onSelect |
| Free | price.amount === 0 renders "Free" (configurable label), not $0.00 — the one place zero is a real, meaningful price |
| Empty | "Enter your address to see shipping options" state |
| Promise | estimatedDelivery displayed verbatim (type stores displayable text) |

## Anti-patterns (wild)
1. Custom div-radios losing keyboard/native form semantics.
2. $0.00 instead of "Free".
3. No preselection → invisible validation error later.
4. Delivery promises with no dates/ranges at all.

## A11y pattern
fieldset + legend ("Shipping method"); native radios with full labels
(name + promise + price all inside the label); checked state via native
semantics; price changes announced by order-summary, not here.

## Sources
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://design-system.service.gov.uk/components/radios/
- https://www.w3.org/WAI/tutorials/forms/grouping/
