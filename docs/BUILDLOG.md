# BUILDLOG

## 2026-08-17 — Alpha deploy review: registry URLs pointed at localhost (Claude Code)

**Founder ask:** review the alpha deploy (`www-vert-alpha.vercel.app`).

**Found (blocker)** — every absolute URL the deployed registry publishes was
`http://localhost:3000`, because `REGISTRY_URL` was never set on the deploy and
each of the four call sites defaulted to localhost independently. Live evidence:
- `/registry.json` → `"homepage": "http://localhost:3000"`
- `/r/variant-selector.json` → `registryDependencies: ["http://localhost:3000/r/commerce-types.json"]`
- home + `/components/<name>` install snippets and the MCP address line
- `/api/mcp` `get_component` returned the same localhost install command

Net effect: `npx shadcn@latest add …` copied from the live site installs
nothing, and any item with a registry dependency fails outright. This is the
product's primary call to action, so nothing else was worth reporting first.

**Fixed** — one resolver, `apps/www/lib/registry-url.ts`, now used by the build
script, home page, docs pages and the MCP route: `REGISTRY_URL` override →
production build uses `VERCEL_PROJECT_PRODUCTION_URL` (stable domain) → any
other Vercel build uses that deployment's own `VERCEL_URL` (a preview installs
what it displays) → `http://localhost:3000` in dev. Trailing slashes stripped;
a bare host gets `https://`.

**Verified** — rebuilt the registry with the alpha's env: homepage and
registryDependencies come out `https://www-vert-alpha.vercel.app/…`; with no
env, still localhost for dev. Lint + typecheck clean, 401 tests green (7 new
for the resolver).

**Rest of the deploy looked healthy** — `/`, `/components`, `/components/<name>`,
`/demo` and `/registry.json` all 200, correct titles, no other localhost leaks.

**Founder note** — the fix needs no dashboard change, but if shopcn gets a
custom domain, set `REGISTRY_URL` to it so published URLs stay stable across
project renames.

## 2026-07-15 — Demo rebuilt as a full multi-page storefront (Claude Code)

**Founder ask:** the single `/demo` page wasn't good enough — make it a real
e-commerce website using all the components.

**Did** — Replaced the one-pager with a complete Field Supply storefront under
`/demo`, exercising all 38 components across real routes:
- **home** — hero, category-card grid (4), featured product-grid (8),
  editorial band, trust footer.
- **/products** — breadcrumbs + filter-panel (honest facet counts, URL-seeded
  category) + sort-dropdown + product-grid + pagination-load-more; search via
  `?q=`.
- **/products/[handle]** — 13 SSG pages: product-gallery (variant-driven),
  product-badge, price, rating-stars, variant-selector, stock-indicator,
  quantity-stepper (stock-clamped), add-to-cart, buy-now, wishlist-toggle,
  product-description-tabs, reviews-section.
- **/cart** — shipping-progress-bar + cart-page + promo-code-input.
- **/checkout** — 4-step: checkout-steps + express-checkout + address-form
  (GOV.UK pattern) + shipping/payment selectors + order-review-block + live
  order-summary sidebar.
- **/order** — order-confirmation + order-tracking-timeline.
- Chrome (announcement-bar + store-nav w/ search + cart-drawer + trust
  footer) wraps every page.

**State** — `lib/store.tsx` shared cart context (add/update/remove, promo,
checkout details, completed-order snapshot) **persisted to localStorage** so
the cart survives reloads like a real store. `lib/catalog.ts` = 13 products /
4 categories with reviews, distributions, and the awkward cases (sale, OOS
combo, fully-OOS, low-stock, single/multi-variant). `lib/checkout.ts` =
shipping methods + free-shipping/tax math shared by cart/checkout/order.

**Change of note** — header cart icon now routes to the full `/cart` page;
the drawer stays the auto-open add-confirmation with direct checkout. Old
`app/demo/catalog.ts` removed; richer themed SVG imagery added under
`public/img/demo/`.

**Verified live end to end** — browse → category filter → search → PDP →
select variant (sale price + "Only 3 left") → add → **persist across hard
reload** → cart → apply SUMMER10 (−$8.40) → 4-step checkout (tax/shipping
recalc, Total $81.65) → place order → confirmation #FS1027 + tracking,
cart+storage cleared. **Zero console errors.** Lint/typecheck clean, 394
tests green, `next build` = 61 pages.

**Founder note** — this is still the placeholder "Field Supply" brand; swap
`app/demo/brand.json` to re-theme the whole store from one file.



## 2026-07-14 — Manual browser test pass, all 38 components (Claude Code)

**Did** — Hands-on manual testing in the live browser against the running
dev server (not just jsdom). Full-suite baseline first: **394 tests green**
(8 types + 25 tokens + 347 registry + 14 www), lint + typecheck clean,
`pnpm audit` clean, `next build` generates all 44 pages.

**Page sweep** — all 43 routes (hero, /components index, /demo, /comparison,
registry.json, 38 component pages) return 200. Static SSR sweep across all
38 component pages: expected accessible markup present; zero unnamed
buttons/links leaking through server render.

**Interactive checks driven like a real shopper:**
- /demo full journey: select Moss/M → sale price with accessible labels →
  add to cart → drawer opens → +qty recalcs subtotal ($35→$70) → remove →
  empty state → Continue shopping closes drawer, focus returns to trigger,
  count back to 0. Zero console errors.
- quantity-stepper: +button, ArrowUp, type 99→clamps to max 9, Home→min 1,
  minus aria-disabled at min. All live.
- promo-code-input: disclosure collapsed→expands+focuses input; invalid code
  shows inline error + aria-invalid + preserves value; SUMMER10 applies with
  announcement + removable chip.
- address-form: all 8 autocomplete tokens correct (shipping-scoped); submit
  assembles Address; invalid tab focuses error summary, summary links move
  focus to the failing field (aria-invalid).
- filter-panel: check→chip appears, collapse group hides options + persists,
  zero-count Clay still toggleable, Clear all resets.
- product-gallery: thumbnail tabs, click swaps panel image, ArrowRight
  moves+activates, roving tabindex (1 tabbable).
- search-bar: search landmark, clear hidden until typed, Enter emits query,
  clear empties + returns focus.
- pagination-load-more: progress text, busy label, polite "12 more loaded",
  button disappears at 48/48.
- wishlist-toggle: aria-pressed flips, accessible NAME stays stable, "Saved"
  announced.
- payment-method-selector: card detail reveals, hides when COD selected,
  ZERO payment inputs in the fieldset (PCI boundary holds live).
- store-nav: labeled landmark, cart button named "Cart, 1 item", mobile
  disclosure toggles aria-expanded.
- reviews-section: all 4 state tabs + distribution filter exercised, zero
  console errors.
- CLI install re-verified against the full 38-item registry: cart-page +
  address-form + product-gallery installed into scratch consumer, deps
  auto-resolved, consumer typechecks.

**Registry payload audit** — all 38 items carry embedded context.json; all
npm deps (radix dialog/tabs, cva) declared; no missing declarations.

**Result** — No bugs found in manual testing. One earlier false alarm on
promo-code (test harness raced the 500ms demo delay) confirmed working with
real keyboard input. Everything behaves as specified.



Newest entries first. Every session appends: did / why / result / half-finished.

---

## 2026-07-13 — ALL 38 COMPONENTS COMPLETE (Claude Code)

**Founder override:** Rahim instructed building all remaining components now,
overriding the brief's launch-metrics gate on step 11 ("build all the
components that are common in all the ecommerce") — logged per §7.

**Did** — the remaining 33 components, each through the full §7 loop
(research file → context.json → build → tests+axe → demo), committed per
group:
- Cart: line-item (extracted; cart-drawer refactored onto it), order-summary,
  promo-code-input, cart-page
- Product display: product-gallery (APG tabs + variant-driven), product-badge,
  rating-stars, reviews-section, product-description-tabs (Radix Tabs),
  product-grid
- Buying: quantity-stepper (APG spinbutton), buy-now-button, stock-indicator,
  wishlist-toggle
- Checkout: checkout-steps, address-form (GOV.UK pattern: autocomplete
  tokens, error summary), shipping-method-selector, payment-method-selector
  (structural PCI boundary), express-checkout-buttons (no fake wallet
  branding), order-review-block
- Discovery: search-bar, filter-panel, sort-dropdown (native select),
  breadcrumbs (APG), pagination-load-more, category-card, store-nav
- Post-purchase: order-confirmation (pure composition), order-tracking-timeline,
  order-history-item
- Trust: trust-badges, announcement-bar, shipping-progress-bar

**Verified** — 394 tests green (347 registry + 25 tokens + 8 types + 14 www);
lint/typecheck clean; prod build clean (44 static pages); registry serves
40 items (38 components + commerce-types + theme-default); docs site shows
38/38 with live demos; MCP search returns new components; address-form's
error-summary state browser-verified.

**Notes / flags**
- reviews-section defines a local Review type — promoting it to
  @shopcn/types needs founder sign-off.
- Test-tooling learnings: dom-accessibility-api concatenates label fragments
  without spaces (use loose regexes); identical section landmarks must be
  axe-tested separately.
- Steps 9 (video) + 10 (launch) remain founder actions; step 12 (theme
  playground + full docs polish) is the last build item.

---

## 2026-07-13 — shadcn-style docs shell + kill-criterion-2 comparison (Claude Code)

**Docs shell** — per founder screenshot: sticky left sidebar (Sections +
Components with active highlighting) beside the content pane, exactly the
ui.shadcn.com docs pattern; stacks below md, no overflow at 375px.

**Kill criterion 2 (§8) — comparison built and recorded at /comparison.**
Method: two ISOLATED agents, identical brief and product data (sale variant,
OOS combination, fully-OOS color); agent B additionally got the context.json
files for variant-selector/price/add-to-cart-button. Artifacts mounted
VERBATIM (lint-exempted as evidence; both typecheck). Probed live:

| Failure point | A (plain) | B (context) |
|---|---|---|
| Fully-OOS color | plain clickable button, no reason | aria-disabled + describedby "Out of stock" |
| OOS combination | selectable into impossible state, warns after | pre-disabled, unreachable |
| Sale price | line-through CSS only (SR hears bare numbers) | real `<s>` element |
| Busy add-to-cart | native disabled (SR focus dump) | aria-disabled + guard |
| Initial state | silently preselects a full variant | no silent selection |

B avoids every documented failure A commits, from the context files alone.
**Founder judgment still required** ("visibly better" is Rahim's call) +
recording for the video. Page: localhost:3000/comparison.

**Session-limit note** — agent B's run was cut off by a usage limit but its
file had already been written; verified complete via typecheck + behavior.

---

## 2026-07-12 — One-site consolidation + detailed browser test pass (Claude Code)

**Founder direction:** everything on ONE site like ui.shadcn.com (no second
server). **Did:** demo store moved to /demo inside apps/www with a scoped
`.demo-theme` generated from app/demo/brand.json (AA-audited; the drawer's
portal gets the class explicitly so it themes outside the subtree);
site-wide sticky nav (shopcn / Components / Demo store / registry.json);
apps/demo-store deleted; launch.json = one server (www:3000). This is a
founder-approved deviation from §3's separate demo-store app — logged.

**Detailed browser test pass (everything live on localhost:3000):**
- Every state of all 5 component demos exercised in the real browser
  (variant-selector 5 states + emission; price 5; add-to-cart 6 incl.
  error-recovery; product-card 6 incl. line-clamp; cart-drawer 4 + events)
- /demo purchase flow: select → sale price labels → busy → drawer (themed,
  portaled) → qty event → Esc close
- Endpoints re-verified (registry.json, /r/*, MCP search over HTTP)
- Keyboard: ArrowRight roving selection verified in real browser
- Responsive: no horizontal overflow at 375px on /, /components, docs, /demo
- 122 tests green; prod build clean (10 static pages)
- One false alarm: add-to-cart error state "stuck" — was test-script racing
  the demo remount; isolated retest passed (error message + recovery OK)

**Next** — kill-criterion-2 side-by-side (two isolated agents, one with
context.json, one without) → /comparison page for founder judgment.

---

## 2026-07-12 — Security pass + session wrap (Claude Code)

**Security pass**
- `pnpm audit`: one moderate (postcss <8.5.10 via next) → fixed with a
  documented override; audit now clean. Audit added to CI (high severity).
- CI hardened to `permissions: contents: read`.
- Secret scan clean; `.env*` ignored; SECURITY.md added documenting the
  posture (read-only endpoints, double-validated names, untrusted brand.json,
  no dangerouslySetInnerHTML, build-script allowlist, UI-only payments).
- Both apps production-build clean.

**Session state — steps 0–8 ALL DONE, gates green (122 tests: 8 types +
25 tokens + 75 registry + 14 www; lint/typecheck clean; audit clean).**

**Remaining Phase-2 DoD item (needs founder):** kill-criterion-2 side-by-side
test — agent WITH shopcn context vs plain shadcn, judged "visibly better" and
recorded. Infrastructure is ready (MCP live, registry installable); the
comparison itself needs founder judgment + recording.

**Founder decision queue (everything flagged this session, one place):**
1. Money = integer minor units (flip now or never — nothing external consumes yet)
2. Default theme: near-black primary placeholder (packages/tokens/src/default-theme.ts)
3. Demo brand "Field Supply" placeholder (apps/demo-store/brand.json)
4. Hero/docs visual direction (structure only so far)
5. GitHub remote + first push (CI has never actually run — publishing is yours)
6. Steps 9 (video) + 10 (launch) — founder actions; local setup is ready

**Proposals (logged, NOT built — §2 scope discipline):**
- Add production builds of both apps to CI (brief specifies lint+types+tests only)
- registry:base "@shopcn/base" item once the component set justifies it
- Extract line-item from cart-drawer when the cart group is built (step 11)

---

## 2026-07-12 — Step 8: www hero + docs pages (Claude Code)

**Did** — Docs pages 100% generated from context.json (the §7 step-5 gate:
no manual edits): /components index + /components/[name] (SSG via
generateStaticParams, unknown slugs 404). Each page: purpose, install
command, LIVE demo with state switcher (same demo.tsx as the registry),
when (not) to use with cross-links, anatomy/states tables, behavior, data
contract, anti-patterns, a11y, public sources, pairsWith (links when built,
"planned" chips when not). Hero: positioning line, install command, three
pillars, links to demo store + registry + MCP. Browser-verified;
`next build` clean (5 SSG pages).

**FOUNDER REVIEW (Rahim)** — hero/docs are deliberately minimal-typographic
structure; final visual direction is yours (§7). Content is generated, so a
styling pass touches layout components only.

**Result** — Step 8 done. Steps 9 (video) and 10 (launch) are founder
actions — everything needed for the video now runs locally: demo-store on
:3001, docs on :3000, re-theme = edit brand.json + restart dev.

---

## 2026-07-12 — Step 7: demo-store (Claude Code)

**Did** — apps/demo-store (Next, port 3001): "Field Supply" storefront
assembled ONLY from registry components (variant-selector, price,
add-to-cart-button, cart-drawer, product-card) + plain layout markup.
brand.json → build-theme.ts → theme.css with a WCAG audit gate (build FAILS
if the brand produces a non-AA theme). Placeholder SVG product imagery.
Catalog exercises sale, OOS combination, fully-OOS value, ranges, 0 reviews.

**Verified live in a real browser** (not just jsdom): variant selection →
sale price with accessible labels in the a11y tree → add to cart → drawer
opens with named per-line controls → quantity change recalcs subtotal →
Escape closes → focus returns to the trigger.

**Bug found by browser verification** — Tailwind v4 auto-content detection
never scans packages/registry (outside each app's root): registry-component
classes didn't exist in CSS and the drawer rendered unstyled/full-width.
Fix: generated theme.css now emits `@source "../../../packages/registry"`
(both apps). jsdom tests can't catch this class — logged as a standing
reason to browser-verify every app-level step.

**FOUNDER REVIEW (Rahim)** — placeholder demo brand invented to unblock the
step (brief §10 said founder defines it): name "Field Supply", moss/terracotta
palette, radius 0.5, tinted tone (apps/demo-store/brand.json). Replace freely —
the store restyles from that one file, which is the video story itself.

**Result** — Step 7 done; launch.json has both servers (www:3000,
demo-store:3001). **Next** — step 8 docs pages + hero.

---

## 2026-07-12 — Steps 5+6: registry endpoints + MCP endpoint (Claude Code)

**Did (step 5)** — apps/www (Next 16 + Tailwind v4). `build-registry.ts`
generates public/r/*.json from packages/registry: description ← context
purpose, **full context.json embedded in meta.shopcn** (so even generic
shadcn-MCP consumers get the AI layer), imports rewritten to consumer paths
(`@/components/shopcn/*`), cross-component imports auto-become
registryDependencies (absolute /r/ URLs), commerce-types ships as a
registry:lib single-file build, theme-default as registry:theme from
@shopcn/tokens. Schema-invalid context.json fails the build (DoD enforced at
distribution too). theme.css for the site is generated from the same tokens.
**VERIFIED end-to-end**: `npx shadcn@latest add <url>` in a scratch consumer
installed all 5 components; dependency chain auto-resolved (product-card →
price + commerce-types); npm deps (radix, cva) added; consumer typechecks.

**Did (step 6)** — MCP endpoint at /api/mcp (mcp-handler, Streamable HTTP):
`search_components` (ranked, searches context too), `get_component`
(source + install command), `get_context` (full context.json). VERIFIED over
HTTP: tools/list, real get_context round-trip, path-traversal input rejected
(zod slug schema + path-containment check + 14 hostile-input tests).

**Security notes** — registry/MCP surface is read-only over generated JSON;
strict name validation both at schema and filesystem layers; conservative
headers (GET-only CORS, nosniff) on /r/*; pnpm build-script allowlist
(esbuild, sharp only). launch.json: `www` on port 3000.

**Decisions**
- Static generated JSON over dynamic loadRegistry() handlers (simpler,
  cacheable; research doc §2 anticipated this). Revisit if serve-time
  context injection is ever needed.
- REGISTRY_URL env drives absolute dependency URLs (localhost default;
  set on deploy).
- registry:base full-system item deferred to v1 packaging (step 11+) — it
  needs the full component set to be meaningful. Logged as planned work.

**Result** — Distribution is live and CLI-verified. **Next** — step 7
demo-store (placeholder brand, flagged) then step 8 docs pages.

---

## 2026-07-12 — Step 4: demo subset complete (Claude Code)

**Did** — price, add-to-cart-button, product-card, cart-drawer, each through
the full loop (research → context.json → build → tests+axe → demo). 75
registry tests green. Notables per component:
- **price**: all money through Intl.NumberFormat (fraction digits from the
  currency itself — JPY safe); sale = `<s>` + sr-only "Current/Original
  price:" labels (strikethrough alone is silent to SRs); compareAt ≤ current
  or cross-currency → treated as data error, renders plain. Loading skeleton,
  never a fake $0.00.
- **add-to-cart-button**: busy uses aria-disabled + activation guard (native
  disabled would dump SR focus to body); never-actionable states use native
  disabled; role=status live region announces adding/added/error; success
  auto-reverts; rejected onAdd recovers to idle with inline error.
- **product-card**: stretched-link pattern — exactly ONE interactive element;
  fixed-aspect image box (zero CLS); rating hidden entirely at 0 reviews;
  OOS = text + mute, still linkable; price delegated to price component.
- **cart-drawer**: Radix Dialog (APG modal correctness for free — §2 says
  use primitives); tests verify focus trap, Esc-close, focus restore to
  trigger; subtotal-only totals + "calculated at checkout"; per-line named
  controls; empty state is never a dead end; presentational (no cart state).

**Fix of note** — replaced a fake-timers test that hung (vitest fake timers
don't drive RTL waitFor) with a short real-timer hold.

**Founder note** — line-item markup currently lives inside cart-drawer;
extracting the standalone line-item component happens in step 11 (cart
group) per the build order.

**Result** — Phase-2 component set done. **Next** — step 5: apps/www +
registry endpoints + CLI install verification.

---

## 2026-07-12 — Step 3: variant-selector (Claude Code)

**Did** — Full per-component loop, establishing the template:
- Research → docs/research/components/variant-selector.md (APG spec fetched
  directly; store patterns via public teardowns — noted method honestly).
- context.json (schema v0) → component implements it literally.
- Registry package tooling: vitest+jsdom+RTL+user-event+jest-axe, `@/lib`
  aliases matching consumer projects, shared fixtures exercising awkward
  cases (OOS combos, fully-OOS value, long names, 0 reviews).
- **Schema gate**: lib/context-schema.ts validator + test that walks every
  component folder — context.json valid + name matches + tsx/test/demo files
  exist. This enforces the DoD automatically forever.
- variant-selector: APG radiogroup per axis, roving tabindex, arrow-select
  skipping unavailable (focus still reaches them → SR hears the reason),
  RTL arrow flip, show-don't-hide with distinguished reasons (OOS vs
  combination), never auto-corrects selection (emits null), loading
  skeletons, swatch support (always with text). 22 registry tests green
  incl. axe zero-violations on 4 states + full keyboard path.

**Decisions**
- Unavailable chips = aria-disabled + focusable (NOT native disabled): a
  natively disabled control vanishes from keyboard/SR — recreating the
  "hidden option" failure. Radix RadioGroup can't express this, so the
  radiogroup is hand-rolled per APG. Documented as deliberate in research +
  context.json (not a §2 violation: no shadcn primitive models this).
- Components import types from "@/lib/commerce-types" (registry:lib item at
  install time; monorepo alias internally).
- eslint-plugin-react-hooks added to lint gates.

**Result** — Step 3 done; template proven. **Next** — step 4 subset.

---

## 2026-07-12 — Step 2: packages/tokens (Claude Code)

**Did** — `@shopcn/tokens`: brand.json validation (hostile-input safe, incl.
CSS-injection guard on font stacks), OKLCH 11-step ramps (50–950, tapered
chroma), full shadcn CSS-var mapping light+dark **plus commerce tokens**
(`--success`, `--warning`, `--price-sale`), WCAG AA auto-enforcement
(`accessiblePair` nudges backgrounds until 4.5:1 + margin holds, in-gamut),
`auditContrast` exported for the playground's live compliance report,
serializers (`toStylesheet`, `toTailwindThemeBlock`), default theme.
25 tests green — including adversarial seeds (mid-gray, neon yellow/green,
near-white/black): AA holds in both modes for every text-on-surface pair.

**Bug caught by tests** — contrast was computed pre-gamut-clamping while
serialization clamps chroma; a pair could pass the check then ship different
pixels. Fixed: all contrast work happens on sRGB-clamped colors + 0.1 margin.

**Decisions (founder review)**
- Dependency: culori (MIT, battle-tested color math) — only runtime dep.
- **Default brand = near-black primary, tinted neutrals, radius 0.625rem**
  (placeholder aesthetic — Rahim to replace; marked in default-theme.ts).
- `tone: "tinted" | "pure"` controls whether neutrals carry a whisper of
  brand hue. Ramps never anchor to the seed's lightness (consistency across
  brands beats fidelity to the seed; components use semantic tokens).
- Commerce tokens added beyond shadcn's set: success/warning/price-sale —
  needed by stock-indicator, price, order-confirmation.

**Result** — Step 2 done; gates green; committed `feat(tokens): …`.
**Next** — step 3, variant-selector full loop.

---

## 2026-07-12 — Step 1: packages/types (Claude Code)

**Did**
- Implemented `@shopcn/types`: Money/Price/PriceRange, Product/Variant/
  ProductOption/SelectedOption/Image/StockStatus/ProductRating, Cart/LineItem/
  Discount/CostBreakdown, Address, Order/OrderStatus/ShippingMethod/
  FulfillmentEvent. Full JSDoc on every type (these surface in docs + AI
  context later). Replaced scaffold placeholders.
- Tests: realistic fixtures under `satisfies` (shape regressions fail
  `pnpm typecheck`) + `expectTypeOf` contract assertions + runtime invariants
  (JSON round-trip, chronology, integer amounts). 8 tests green; lint +
  typecheck green.

**Why** — Step 1 of §9. Every component consumes these interfaces (§2).

**Decisions (design-level, flagged for founder review — foundational data contracts)**
- **Money = integer minor units** (`{ amount: 1999, currencyCode: "USD" }`),
  Stripe-style: no float drift, unambiguous for adapters. Components format.
- **Absent means "not yet calculated"** in `CostBreakdown` (shipping/tax):
  UIs must render "Calculated at checkout", never fake zeros.
- **Disable, don't hide**: `Variant.availableForSale` boolean + optional
  `stockStatus`/`quantityAvailable`; unavailable variants stay in data so
  UIs can disable-with-explanation (checkout UX evidence base, brief §1).
- **Address is internationally permissive**: only `line1`, `city`,
  `countryCode` required; single `name` preferred over first/last (GOV.UK
  pattern); per-country requirements are address-form's job.
- **Timestamps = ISO 8601 strings**, all types JSON-serializable (RSC-safe,
  registry-payload-safe). No classes, no Dates.
- Beyond the 8 named types, added only constituents the 38 components
  demonstrably need (Image, ProductOption, ShippingMethod, Discount,
  FulfillmentEvent…). Deliberately NOT added yet: Review, Customer,
  PaymentMethod — added when their components' research demands them.

**Result** — Step 1 done; CHECKLIST ticked; committed `feat(types): commerce type contracts`.

**Half-finished / notes**
- Nothing half-finished. Next unchecked item: **step 2, packages/tokens**.
- If founder disagrees with Money minor-units (vs decimal strings), now is
  the cheapest moment to flip it — nothing consumes the types yet.

---

## 2026-07-12 — Step 0: repo scaffold + registry/MCP research (Claude Code)

**Did**
- Repo-level research per §6: shadcn registry spec (registry.json /
  registry-item.json schemas), `registry:base` semantics, serving modes,
  CLI install/test commands, and the shadcn MCP server →
  [research/registry-and-mcp.md](./research/registry-and-mcp.md).
- Scaffolded pnpm monorepo per §3: root tooling (ESLint flat config,
  TypeScript strict base, Vitest), `packages/types` + `packages/tokens`
  skeletons (placeholder src + smoke tests so CI gates are exercised),
  `packages/registry` README (component template contract), `apps/www` +
  `apps/demo-store` README placeholders (no package.json yet — deliberate,
  see decisions), docs set (GOALS, ARCHITECTURE, COMPONENTS, CHECKLIST,
  BUILDLOG), CLAUDE.md session-start pointer, README, MIT LICENSE.
- CI: GitHub Actions workflow (pnpm install → lint → typecheck → test).
- Verified locally: `pnpm lint`, `pnpm typecheck`, `pnpm test` all green.
- git init (local only — no remote created; publishing is a founder action).

**Why**
Step 0 of §9; research required by §6 before building distribution.

**Key research takeaways**
1. shadcn ships a generic MCP server that exposes ANY configured registry to
   AI clients — we get baseline AI installability for free; our own MCP
   endpoint (step 6) is still the differentiator because of `get-context`.
2. `registry:base` supports `extends` (we extend shadcn/ui, per §2) and a
   `config` incl. `rtl` — aligns with the RTL-safe guardrail.
3. Tokens generator must emit the `cssVars: { theme, light, dark }` OKLCH
   shape — same artifact feeds registry themes and the docs playground.
4. Modular `registry.json` via `include` maps 1:1 onto our folder-per-component
   layout; start distribution with static `shadcn build`, move to dynamic
   route handlers if we want context injection at serve time.

**Decisions (tooling not specified by brief — logged per §2)**
- pnpm installed via npm user-global (corepack blocked by Windows perms).
- ESLint 10 flat config + typescript-eslint; Vitest 4.
- TypeScript pinned to ~5.9 (not 7.x): typescript-eslint 8.x crashes against
  TS 7's native compiler; revisit when the ecosystem catches up.
- apps/* left as README placeholders: scaffolding Next.js months before its
  build-order step (5–8) would only produce version rot. Workspace globs
  already include `apps/*`, so adding the app later is zero-config.
- packages/registry has no package.json yet — added at step 3 with the first
  component so the workspace graph carries no empty package.
- Added CLAUDE.md as a session-start pointer to brief + BUILDLOG + CHECKLIST
  (the brief's §7 session-start protocol, made discoverable).

**Result** — Step 0 done: gates green locally, CI defined, research written.
CHECKLIST step 0 ticked. Committed as `chore(repo): scaffold monorepo, CI, docs (step 0)`.

**Half-finished / notes for next session**
- Nothing half-finished. Next unchecked item: **step 1, packages/types**.
- CI is defined but has never run (no GitHub remote — founder decides on
  publishing). First push should confirm the workflow is green.
- Open founder items unchanged (brief §10): name collision check, interview
  notes, demo-store brand.json.
