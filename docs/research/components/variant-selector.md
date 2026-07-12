# Research: variant-selector

Date: 2026-07-12. Method note: store patterns synthesized from public
teardowns, published screenshots, and vendor documentation (agent environment
— no visual store walkthroughs); UX findings from public Baymard/secondary
sources; a11y from the W3C APG spec directly. Original synthesis, no paid
content.

## Store patterns observed (public record)

- **Nike** — size grid of rectangular chips; out-of-stock sizes remain visible,
  grayed/struck, not clickable; selected chip gets a border. Color = thumbnail
  swatches that swap gallery imagery.
- **ASOS** — size dropdown with " - Out of stock" suffix on unavailable rows
  (visible but marked). Dropdowns hide options until opened — Baymard testing
  found this wastes effort when a user's size turns out unavailable.
- **Amazon** — mixed chips/dropdowns; unavailable combos struck through but
  selectable, flipping the page to an "unavailable" state; image updates per
  selection.
- **Apple** — large radio-card selectors (label + price delta per option);
  strictly sequential axes (later axes disabled until earlier chosen).
- **Allbirds** — color swatches + size chips; OOS sizes struck with
  "notify me" affordance on selection of an OOS size.

**Most common presentation:** chip/button grid per option axis (not dropdowns),
axis label showing the selected value, unavailable values visible but visually
muted/struck.

## Public UX research findings

- Confusing/frustrating option selection is implicated in ~17% of product-page
  abandonments (Baymard, public summary).
- Hiding unavailable options tests poorly: users invest effort, then discover
  their size/color was never available. **Show, disable, explain** is the
  consistent recommendation.
- Dropdowns for sizes test worse than visible chips (hidden-by-default
  availability).
- Selected value should be echoed as text near the axis label — swatch-only
  selection fails color-blind users and ambiguous swatches.

## Behavior differences seen in the wild + our choices

| Question | Wild variants | shopcn choice + why |
|---|---|---|
| Unavailable options | hide / disable / selectable-with-warning | **Disable with explanation, never hide** (Baymard); explanation distinguishes "out of stock" from "unavailable with current selection" |
| Cross-axis filtering | filter other axes / no filtering | Filter availability of OTHER axes live; never auto-change the user's selection |
| Selection becomes invalid | auto-jump to valid variant / keep + warn | **Keep + emit null variant** — silently moving a user's choice is a dark-pattern-adjacent surprise; pairing components (add-to-cart) react to null |
| OOS value interaction | inert / click shows notify-me | Focusable (aria-disabled), click does NOT select; explanation exposed to SR + visible strike style. Notify-me is out of scope v1 |
| Control type | chips / dropdown / radio-cards | Chips (radio semantics). Dropdown variant deferred (whenNotToUse → sort-dropdown pattern for 10+ values) |

## A11y pattern chosen (W3C APG: Radio Group)

One **radiogroup per option axis** (`role="radiogroup"` + `aria-labelledby`
pointing at the axis label). Each value chip: `role="radio"`,
`aria-checked`, roving tabindex (checked or first enabled chip is the tab
stop). Keyboard: Tab enters at checked chip; Right/Down = next + select;
Left/Up = previous + select; wraps at both ends; Space selects focused.
RTL: Left/Right flip to match visual direction.

**Deliberate deviation from native disabled:** unavailable chips use
`aria-disabled="true"` and STAY focusable, with `aria-describedby` explaining
why. Rationale: APG permits it; a natively `disabled` control is invisible to
keyboard users, recreating the "hidden option" failure Baymard warns about.
Arrow-selection skips aria-disabled chips (moving selection onto an
unavailable value would emit an impossible state); arrow FOCUS still reaches
them so SR users can hear the explanation. This nuance is why Radix
RadioGroup (native-disabled items, skipped entirely) can't express the
pattern and the roving tabindex is implemented directly — NOT a rebuild of a
shadcn primitive; no shadcn/Radix primitive models it.

## Anti-patterns spotted in the wild (3+)

1. Hiding out-of-stock values entirely (several fashion stores) — wasted user
   effort, availability invisible.
2. Auto-switching the user's selected size when they change color — silent
   selection mutation, cart errors.
3. Swatch-only color selection with no text label — inaccessible to
   color-blind users, ambiguous ("which blue?").
4. Dropdowns for ≤6 sizes — availability hidden behind a click for no space
   gain.
5. Disabled state with no explanation — user can't tell OOS from "doesn't
   exist in this combination".

## Sources

- https://www.w3.org/WAI/ARIA/apg/patterns/radio/ (APG radio group)
- https://baymard.com/blog/current-state-ecommerce-product-page-ux (public)
- https://baymard.com/blog/color-and-variation-searches (public)
- https://easyappsecom.com/guides/shopify-variant-selector-guide
- https://www.nosto.com/blog/how-to-create-the-perfect-ecommerce-product-page-part-two/
