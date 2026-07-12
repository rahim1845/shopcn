# shopcn — Claude Code Work Brief (v1.0, 2026-07-09)
Single source of truth for building shopcn. Read fully before any work. Founder: Rahim (product designer, final say on all design decisions).

---

## 1. WHAT WE ARE BUILDING

**shopcn** (working name): an open-source, AI-native e-commerce design system built ON TOP of shadcn/ui.

Three layers:
1. **Components** — 38 core commerce components (list in §5) covering what every online store needs, regardless of industry.
2. **Theming** — `brand.json` (brand colors, radius, typography, tone) → auto-generated contrast-safe OKLCH token ramps → CSS variables → whole system restyles.
3. **Context layer (THE differentiator)** — every component ships a `context.json`: purpose, anatomy, states, behavior, data contract, when-to-use, anti-patterns, a11y. One file generates BOTH the human docs page AND the AI-readable context (via MCP/registry). Nothing ships without it.

**Audience:** builders who repeatedly create e-commerce UIs (designers, freelancers, AI/vibe-coders). Store owners benefit via theming but are not the adoption target.

**Outcome:** open-source (MIT) + portfolio. Success = adoption (stars, installs), not revenue.

**Positioning:** "The shadcn registry for stores — AI agents build with it correctly, owners re-theme it without code."

**Evidence base:** ~70% cart abandonment stable for a decade; fixing documented checkout UX issues can lift conversion ~35%; average leading site has ~39 known checkout UX problems. shopcn encodes the fixes into components so nobody re-guesses them.

---

## 2. NON-NEGOTIABLE GUARDRAILS

- Built on shadcn/ui primitives + conventions (Tailwind v4, CSS variables, copy-code-into-project distribution). Do NOT rebuild base primitives.
- Data-agnostic: components consume typed interfaces from `packages/types` (Product, Variant, Price, Money, Cart, LineItem, Order, Address). NO platform bindings (no Shopify/Medusa SDKs) in v1.
- v1 is web-only, responsive, WCAG 2.1 AA, RTL-safe. No React Native.
- v1 non-goals: theme editor GUI, vertical overlay packs, platform adapters, payment processing logic (payment components are UI only).
- IP rule: context content must be ORIGINAL synthesis. Never reproduce Baymard premium research or any paid/copyrighted material. Cite only public sources.
- No component is "done" without: full context.json + all states + tests + docs page rendering (see §8 Definition of Done).
- Scope discipline: if a task isn't in this brief, log it as a proposal in BUILDLOG.md — don't build it.

---

## 3. REPO ARCHITECTURE (pnpm monorepo)

```
shopcn/
  packages/
    types/            # commerce-types: Product, Variant, Price, Money, Cart, LineItem, Order, Address
    tokens/           # brand.json -> OKLCH ramps (contrast-checked) -> CSS variables; exports generator + default theme
    registry/         # components; each:
      <name>/
        <name>.tsx
        context.json
        <name>.test.tsx
        demo.tsx      # live preview with state switcher
  apps/
    www/              # docs site (Next.js): registry JSON endpoints (/registry.json, /r/[name].json), MCP endpoint, docs pages auto-generated from context.json, theme playground, hero
    demo-store/       # fictional store built ONLY from registry components (dogfood; set for demo video)
  docs/               # GOALS.md, ARCHITECTURE.md, COMPONENTS.md, BUILDLOG.md, CHECKLIST.md, research/
```

Distribution channels: (1) shadcn CLI via hosted registry incl. `registry:base` full-system install; (2) MCP endpoint exposing search/get-component/get-context; (3) SKILL.md teaching agents system conventions.

---

## 4. context.json SCHEMA v0 (required fields, versioned)

```json
{
  "specVersion": "0.1",
  "name": "variant-selector",
  "purpose": "1-2 sentences: what problem this solves in a store",
  "whenToUse": ["..."],
  "whenNotToUse": [{ "situation": "...", "useInstead": "component-name" }],
  "anatomy": [{ "part": "swatch", "role": "..." }],
  "states": { "default": "...", "selected": "...", "unavailableCombination": "behavior description", "outOfStock": "...", "loading": "..." },
  "behavior": ["interaction rules, e.g. selecting a color filters available sizes; never hide unavailable options, disable with explanation"],
  "dataContract": { "consumes": ["Product", "Variant"], "emits": ["onVariantChange(variantId)"] },
  "patterns": [{ "pattern": "...", "source": "public URL" }],
  "antiPatterns": ["..."],
  "a11y": ["ARIA pattern used, keyboard behavior, focus rules"],
  "pairsWith": ["add-to-cart-button", "stock-indicator"]
}
```

---

## 5. COMPONENT INVENTORY (38 core)

Product display (8): product-card, product-gallery, price, product-badge, rating-stars, reviews-section, product-description-tabs, product-grid
Buying (6): variant-selector (BUILD FIRST — template), quantity-stepper, add-to-cart-button, buy-now-button, stock-indicator, wishlist-toggle
Cart (5): cart-drawer, cart-page, line-item, order-summary, promo-code-input
Checkout (6): checkout-steps, address-form, shipping-method-selector, payment-method-selector (UI only), express-checkout-buttons, order-review-block
Discovery/nav (7): search-bar, filter-panel, sort-dropdown, breadcrumbs, pagination-load-more, category-card, store-nav
Post-purchase (3): order-confirmation, order-tracking-timeline, order-history-item
Trust/merch (3): trust-badges, announcement-bar, shipping-progress-bar
States: skeletons (card/grid/cart/page) + empty states (cart/search/orders) ship as variants of the above.

**Phase 2 demo subset (build first, in order):** variant-selector → product-card → price → add-to-cart-button → cart-drawer.

---

## 6. RESEARCH PROTOCOL (mandatory BEFORE building each component)

Goal: ground every component's context.json in observed reality, not memory. Save findings to `docs/research/components/<name>.md` before writing code.

**Per component, study:**
1. **3–5 real stores** — observe (don't copy code) how leaders handle it: e.g. Amazon, Nike, ASOS, Zara, Apple, Sephora, Allbirds, Etsy. Note: states shown, edge cases (out-of-stock, long names, 0 reviews), mobile behavior, microcopy patterns.
2. **2+ open design systems** — how they document/build the nearest equivalent: Shopify Polaris (closest domain), GOV.UK Design System (best form patterns — gold for address-form), Atlassian, Carbon, Material. Study their anatomy/behavior documentation style.
3. **ARIA Authoring Practices Guide (APG)** — the exact interaction pattern (listbox, radio group, dialog, etc.) for keyboard + screen reader behavior. This defines the a11y field.
4. **Public UX research** — Baymard FREE articles, NN/g articles, Smashing Magazine, public teardowns. Synthesize into your own words; record source URLs in context.json `patterns[]`.
5. **Pattern libraries** — Mobbin (free tier) / similar for mobile commerce screenshots when relevant.

**Output per component (research file):** most common presentation across stores studied; state inventory observed; behaviors that differ and which we choose + why; a11y pattern chosen; 3+ anti-patterns spotted in the wild. This file feeds context.json directly.

**Repo-level research (do once, first):** shadcn registry spec + registry:base + MCP server docs (ui.shadcn.com/docs/registry) — required before building distribution.

---

## 7. AGENT WORKFLOW (how Claude Code should work)

**Session start:** read this brief + docs/BUILDLOG.md (newest entries) + docs/CHECKLIST.md. Work ONLY on the next unchecked item unless founder says otherwise.

**Per-component loop:**
1. RESEARCH per §6 → write docs/research/components/<name>.md
2. SPEC → write context.json (founder reviews specs for design decisions when possible)
3. BUILD → component on shadcn primitives, typed props from packages/types, all states from the spec
4. TEST (gates, all must pass):
   - Unit/interaction tests (Vitest + Testing Library): every state reachable, every behavior rule in context.json has a test
   - A11y: jest-axe/axe-core zero violations; keyboard path tested per APG pattern
   - Type check + lint clean
   - demo.tsx renders every state via state switcher
   - Visual sanity at 375px and 1280px
5. VALIDATE CONTEXT: context.json validates against schema; docs page auto-generates from it without manual edits
6. LOG: append BUILDLOG.md entry (did/why/result/half-finished); tick CHECKLIST.md
7. COMMIT with conventional message (feat(registry): variant-selector)

**Session end:** update BUILDLOG.md; note half-finished work explicitly; never leave undocumented state.

**Escalate to founder (don't decide alone):** visual design direction, naming, adding/cutting components, any deviation from this brief, publishing/launch actions.

---

## 8. DEFINITION OF DONE

- Component: research file + context.json (schema-valid) + all states implemented + tests green (unit, a11y, types) + demo with state switcher + auto-generated docs page renders.
- Phase 2 (demo milestone): 5 subset components done + packages/types + packages/tokens minimal + registry install working via `npx shadcn add` from hosted registry + MCP endpoint answering get-context + demo-store page assembled + side-by-side test: agent WITH context vs plain shadcn produces visibly better commerce UI (this is kill criterion 2 — record the comparison).
- Phase 3 gate: landing + 90-sec re-theme video launched; ≥100 stars or ≥50 signups within 2 weeks of launch push, else STOP and reassess (kill criterion 1).
- v1: all 38 components done + docs site complete (component pages, theme playground, For-AI page, demo store) + registry:base full install + SKILL.md + README + MIT license.

---

## 9. BUILD ORDER

0. Repo scaffold (pnpm monorepo, CI: lint+types+tests) + shadcn registry/MCP spec research
1. packages/types → 2. packages/tokens (brand.json → CSS vars, contrast-checked) → 3. variant-selector full loop (template for everything) → 4. remaining demo subset → 5. registry endpoints + CLI install verified → 6. MCP endpoint → 7. demo-store page → 8. www hero + 5 docs pages → 9. record video → 10. Phase 3 launch → 11. (gated) remaining 33 components by group: cart → product display → checkout → discovery → post-purchase → trust → 12. theme playground + full docs site.

## 10. OPEN ITEMS
- Name "shopcn" provisional — collision check before launch (founder).
- Founder to add validation notes → docs/research/interviews.md.
- Fictional demo-store brand: founder to define brand.json (name, colors, vibe) before step 7.
