# Build checklist

Mirrors brief §9. Work ONLY on the next unchecked item unless the founder says
otherwise. Tick an item only at its Definition of Done (brief §8).

- [x] **0. Repo scaffold** — pnpm monorepo + CI (lint+types+tests) + shadcn registry/MCP research _(2026-07-12; CI defined but unverified on GitHub until a remote exists)_
- [x] **1. packages/types** — Product, Variant, Price, Money, Cart, LineItem, Order, Address _(2026-07-12; design decisions flagged in BUILDLOG for founder review)_
- [x] **2. packages/tokens** — brand.json → CSS vars, contrast-checked _(2026-07-12; default brand colors are placeholder — founder to review)_
- [x] **3. variant-selector** — full loop (research → context.json → build → test → validate → log); template for everything _(2026-07-12)_
- [x] **4. Remaining demo subset** — product-card → price → add-to-cart-button → cart-drawer _(2026-07-12)_
- [x] **5. Registry endpoints** + CLI install verified (`npx shadcn add` from hosted registry) _(2026-07-12; verified in scratch consumer)_
- [x] **6. MCP endpoint** — search / get-component / get-context _(2026-07-12; verified over HTTP incl. hostile inputs)_
- [x] **7. demo-store page** _(2026-07-12; PLACEHOLDER brand "Field Supply" — founder to replace, see BUILDLOG)_
- [x] **8. www hero + 5 docs pages** _(2026-07-12; generated from context.json; visual direction = founder pass)_
- [ ] **9. Record 90-sec re-theme video**
- [ ] **10. Phase 3 launch** _(founder action — escalate, never publish alone)_
- [x] **11. remaining 33 components** — cart → product display → buying → checkout → discovery → post-purchase → trust _(2026-07-13; founder override of the launch gate — ALL 38 COMPONENTS DONE)_
- [ ] **12. Theme playground + full docs site** _(built locally 2026-12-31: playground, 50 component pages, home, index; tick when founder approves and it is live)_
- [x] **13. Interactive set (12 components)** _(2026-12-31; founder asked for "more components"; names are defaults to review)_

## Open items (brief §10 — founder)
- [ ] Name "shopcn" collision check before launch
- [ ] Validation notes → docs/research/interviews.md
- [ ] demo-store brand.json (name, colors, vibe) before step 7
