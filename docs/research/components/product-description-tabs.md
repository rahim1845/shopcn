# Research: product-description-tabs

Date: 2026-07-13. Method: PDP information-architecture patterns from public
record + APG tabs spec. Original synthesis.

## Store patterns
- PDPs split long-form content into Description / Details(Materials/Specs) /
  Shipping & Returns. Desktop: horizontal tabs (Nike, many Shopify themes);
  mobile: accordions (ASOS). Amazon uses long scroll with anchors.
- Baymard public guidance: don't hide critical purchase info (shipping cost,
  returns) EXCLUSIVELY behind a non-default tab — surface essentials near
  the buy box too.

## Choices
| Question | Choice + why |
|---|---|
| Primitive | Radix Tabs (shadcn's tabs primitive) — APG-correct roving tabindex, automatic activation, orientation for free; §2 says use primitives |
| Data | `sections: { id, label, content: ReactNode }[]` — content is consumer markup; component owns structure not copy |
| Mobile | v1 keeps tabs (they wrap); accordion variant deferred (whenNotToUse points to it) |
| Default | First section, or `defaultSectionId` |
| Sanitization | Content is ReactNode — no HTML string injection path at all |

## Anti-patterns (wild)
1. Hiding shipping/returns info ONLY inside a tab (drives abandonment).
2. DIY tabs with click-only divs (no keyboard/roles).
3. Tab panels that unmount scroll position erratically on switch.
4. Critical spec content behind hover.

## A11y pattern (APG Tabs)
tablist/tab/tabpanel with automatic activation, arrow-key navigation,
Home/End (Radix provides); panel labeled by its tab; focusable panel for
long content.

## Sources
- https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
- https://baymard.com/learn/checkout-flow-ux-optimization (public)
- https://www.nngroup.com/articles/tabs-used-right/
