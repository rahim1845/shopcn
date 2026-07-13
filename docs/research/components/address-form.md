# Research: address-form

Date: 2026-07-13. Method: GOV.UK Design System address pattern (fetched
2026-07-13), autocomplete spec, checkout form research (public Baymard
guides). Original synthesis. This is the gold-standard-pattern component —
GOV.UK's address research is the best public form research that exists.

## Key findings (GOV.UK + public checkout research)

- **autocomplete attributes are the single highest-leverage detail**:
  name, address-line1, address-line2, address-level2 (city), postal-code,
  country, tel, email — browser autofill measurably reduces abandonment
  and typos. GOV.UK documents the exact mapping.
- **Single full-name field** beats first/last split internationally
  (many cultures don't split; assembly order varies).
- Address line 2 is ALWAYS optional and labeled as such; never required.
- County/region: optional; postcode: optional per country (some countries
  have none); GOV.UK says drop fields your users don't need.
- Errors: inline per-field messages linked via aria-describedby + an error
  summary focused on submit (GOV.UK error-summary pattern); errors never
  disappear-only-on-toast.
- Labels above fields, never placeholder-as-label (vanishing labels are a
  top documented checkout failure).
- Optional marked, not required — mark the exception ("(optional)").

## Choices
| Question | Choice + why |
|---|---|
| Fields | name, line1, line2 (optional), city, region (optional), postalCode (optional), countryCode (select), phone (optional) — Address type shape |
| Validation | Consumer passes `errors` map (server/schema owns rules — country-specific validation is data, not component logic); component renders + wires + announces them |
| Error summary | Rendered when errors exist; role=alert, links focus their fields (GOV.UK pattern) |
| Countries | `countries: {code, name}[]` prop — no baked-in country list (localization/politics live in data) |
| Submit | onSubmit(address) with native form semantics (Enter works) |
| Autocomplete | Exact spec tokens per field, section-scoped via `autocompleteSection` (shipping vs billing) |

## Anti-patterns (wild)
1. Placeholder-as-label (vanishing context).
2. First/last name split forced on international users.
3. ZIP required for countries without postal codes.
4. Errors only as toasts; no error summary; focus left where it was.
5. Country dropdown missing autocomplete="country".

## A11y pattern
Real <form>; every input labeled; optional marked in the label;
aria-describedby for errors + hints; error summary role=alert with links;
aria-invalid on failing fields; submit stays enabled (validation on
attempt, not gating).

## Sources
- https://design-system.service.gov.uk/patterns/addresses/
- https://design-system.service.gov.uk/components/error-summary/
- https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
