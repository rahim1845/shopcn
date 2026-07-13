# Research: store-nav

Date: 2026-07-13. Method: store-header conventions from public record +
navigation landmarks guidance. Original synthesis.

## Store patterns
- Header: logo (home link), primary category links, search, account,
  cart button with count badge. Mobile: hamburger → drawer/sheet with the
  same links. Cart count updates announce ("2 items in cart").
- Mega-menus are common on big catalogs but a separate beast.

## Choices
| Question | Choice + why |
|---|---|
| Scope | v1 = header shell: logo slot, links, search slot, account slot, cart trigger w/ badge; mobile menu via disclosure (button + collapsing panel). Mega-menu = out of scope (whenNotToUse) |
| Cart badge | Count in the button's accessible name ("Cart, 3 items"); badge visual aria-hidden; count changes announced politely |
| Slots | searchSlot/accountSlot/cartTrigger as ReactNode — composition over configuration (stores wire search-bar + cart-drawer trigger in) |
| Sticky | Consumer's layout decision; component is position-agnostic |
| Current | aria-current="page" on the active link (activeHref prop) |

## Anti-patterns (wild)
1. Cart count only as a visual badge (SR hears "button").
2. Hamburger with no aria-expanded or name.
3. Logo link with no accessible name (image alt "").
4. Nav links in divs (no landmark, no list).

## A11y pattern
header + nav landmark labeled "Store"; list of links; aria-current for the
active page; mobile toggle = disclosure button (aria-expanded/controls);
cart trigger named with live count; count changes via polite status.

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
- https://www.nngroup.com/articles/hamburger-menus/
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
