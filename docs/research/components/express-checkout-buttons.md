# Research: express-checkout-buttons

Date: 2026-07-13. Method: wallet-button conventions from public record +
platform brand guidelines summaries. Original synthesis.

## Store patterns
- Wallet row at cart/checkout top: Apple Pay / Google Pay / Shop Pay /
  PayPal, "or" divider, then regular checkout. Wallets detect availability
  client-side (Apple Pay only on Safari etc.) — rows must not render
  unavailable wallets.
- Brand guidelines require specific button treatments — real deployments
  use each wallet's OWN button SDK/asset.

## Choices
| Question | Choice + why |
|---|---|
| Scope | Layout + semantics shell: renders consumer-provided wallet nodes (each wallet's SDK button) in an accessible group with the divider. shopcn ships NO fake wallet branding (trademark + correctness) |
| Fallback | Generic labeled buttons {id, label, onClick} for prototyping, clearly documented as placeholder |
| Divider | "or" divider labeled for AT (separator with text) |
| Empty | Renders nothing when no wallets are available (never an empty frame) |
| Order | Consumer-controlled (wallet share differs per market) |

## Anti-patterns (wild)
1. Home-made Apple Pay buttons violating brand guidelines and breaking trust.
2. Showing wallets that can't work in the current browser.
3. Wallet row with no "or" path to regular checkout.
4. Icon-only unlabeled wallet buttons in the fallback.

## A11y pattern
role=group labeled "Express checkout"; children are the wallets' own
accessible buttons (or labeled fallbacks); divider text visible + readable.

## Sources
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://developer.apple.com/design/human-interface-guidelines/apple-pay
- https://developers.google.com/pay/api/web/guides/brand-guidelines
