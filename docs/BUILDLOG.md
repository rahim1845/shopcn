# BUILDLOG

## 2027-01-01 (d) — Slide to confirm centered at any text size; demo cart in dev (Claude Code)

Founder approved the release; pushed and deployed 2027-01-02.

- slide-to-confirm: the track was 52px but the handle was sized in rem, so the
  handle left the middle when the browser's text size wasn't 16px (founder saw it
  at 12px). Both now come from one `--handle` size. Measured 4px on every side at
  text 12-24px and screen scale 1-1.75. Screenshots of all 65 at 12, 16 and 22px:
  no other component breaks this way. At 22px in narrow frames, liquid-switch
  shortens its labels and order-review-block's long email runs under Edit.
- The store wrote its empty starting cart over the saved one before the restored
  lines arrived. Under `next dev`, where React runs effects twice, the cart was
  lost on every full page load. Production kept it. Saving now waits for `ready`.
- Found by the browser shopping flow against the dev server. No unit test: the
  www test setup has no DOM.

## 2027-01-01 (c) — Motion set: 15 new components, upgrades (Claude Code)

Founder approved the names, the home page change and the release (pushed and
deployed the same day, with the spacing fixes below). Founder approved the liquid,
particle and carousel groups and upgrades to existing components: calm by
default, a setting to go bolder or simpler.

- New `lib/motion.ts` (ships as registry item `motion`, no npm packages):
  interruptible springs, particle bursts, photo pieces, snapping scroll track,
  `IntensityProvider`.
- Every new component takes `intensity`: `none`, `calm` (default), `bold`. Own
  prop wins over the provider. A system set to less motion always means `none`.
  The playground has a Motion control for them.
- Liquid: liquid-add-to-cart, liquid-shipping-bar, glass-nav, liquid-switch,
  liquid-stepper. Particles: wishlist-burst, order-celebration, particle-image,
  sold-out-dissolve. Scrolling: depth-carousel, hero-carousel, brand-marquee,
  swipe-stack, scroll-story, product-feed.
- Upgraded: cart-drawer slides in and out; product-gallery fades between
  photos; product-card and product-grid take an optional `hoverImage` (used in
  the demo store); add-to-cart-button, buy-now-button, wishlist-toggle,
  quantity-stepper, variant-selector and shipping-progress-bar got press and
  change feedback. These follow less motion too but have no `intensity`.
- Registry build: the npm import check no longer trips over exported types.

**Confirmed by founder:** all names above; home page now features
depth-carousel, swipe-stack and liquid-add-to-cart instead of
price-range-slider, sale-countdown and review-form.

**Fixed right after release:** in swipe-stack, a card held still before letting
go, or only twitched, could still fly off. Found by running the browser checks
against the live site.

**Known limits**
- Glass bends the picture behind it only in Chrome and Edge, and only on
  `bold`; elsewhere it is plain frosted glass.
- product-feed supports video, but the demo shows photos: there are no clips.
- Research notes use public sources plus general knowledge of the named
  stores; the stores were not opened again.
- Checked in Edge only. Not on real phones, Safari, Firefox or with a screen
  reader.

## 2027-01-01 (b) — No extra layer behind components, even spacing (Claude Code)

**Founder request (screenshots):** remove the extra background behind components, fix spacing and
corners. Released together with entry (c).

- The docs site drew its own card behind every component. Removed from tiles, playground, anatomy
  and state pictures. Two exceptions: a component set to the opposite theme of the site keeps a
  background, or it could not be read; cart drawer, store nav and size guide keep their small window.
- Light mode: those surfaces are white with a thin outline, since pale badges and tracks disappear on grey.
- `slide-to-confirm`: exactly 4px on every side of the handle, also on scaled screens (the border
  rounded unevenly). The focus ring goes around the track instead of filling that gap.
- `express-checkout-buttons`: long wallet names get room instead of touching the edge; demo names shortened.
- `product-card` badge sits 12px in, like the labels in `image-compare`. `wishlist-toggle` has more side
  padding with text and is a true square without.

## 2027-01-01 — Code and security audit, fixes (Claude Code)

**Founder request:** audit the code and security and fix any issues, then push and make it live.
Full list: [docs/audits/2027-01-01-code-security.md](./audits/2027-01-01-code-security.md).

- Security: tracking links only for http(s), stricter font check in `brand.json`, registry index no
  longer served as a component, CI actions pinned to commits, a stray lock file untracked.
- 8 components crashed the page on bad data; 5 had input, keyboard or focus bugs. All have tests.
- Demo store: cart and checkout now agree on shipping. Cart rules moved to `app/demo/lib/cart.ts`.
- Checked: lint, types, 671 tests, production build, scripted shopping flows on that build.

**Defaults chosen, change if wrong:** standard shipping is $6 under $75 (the help page already said
so); free shipping counts the amount after discounts; Apple Pay and Google Pay use standard shipping.

**Open, founder:** branch protection, Dependabot, private vulnerability
reporting (GitHub settings).

## 2026-12-31 (i) — Pushed and live (Claude Code)

**Founder said:** push to git and make it live. Entries (b) to (h) are now on `main` and at
https://www-vert-alpha.vercel.app. PR 1 is closed; its fix is included.

- First deploy failed: pnpm 11.12.0 was withdrawn as a broken release. Moved to 11.29.1.
- GitHub CI passes for the first time.
- Checked on the live site: the scripted shopping flows, installing four components into an empty
  project, the MCP endpoint, security headers, sitemap.
- Vercel is **not** connected to GitHub, so a push does not update the site. Deploy with
  `vercel deploy --prod` from the repo root.

**Open, founder:** branch protection, Dependabot, repo description and link (GitHub settings).

## 2026-12-31 (h) — Real-looking photos and a new demo store home (Claude Code)

**Founder request:** update the demo store, and replace the drawings with images made in Figma with
Nano Banana. Released together with entry (c).

- 36 images generated in Figma with `gemini-3.1-flash-image` (Nano Banana 2); 35 used, one hero was
  redone. Originals are in the Figma file
  [Field Supply product photos](https://www.figma.com/design/2WbTnWUeWN6x17Guv0sLBI). They cost
  Figma AI credits.
- One photo per product and colour, plus a second photo for the tee, jacket, mug, bottle, tote,
  rucksack and cap (`morePhotos` in `app/demo/lib/catalog.ts`). Saved as WebP in `public/img`.
  All SVG drawings are gone. Supersedes "drawn product pictures" in entry (g).
- Edits after generation: a brand name was cropped out of the workshop photo; the black tee was
  resized to line up with the sand one for image-compare.
- Demo store home: photo hero, square category photos, a shop-the-look section with four products
  the store sells, and a repairs section. The small capitals line above the title is gone.
- Component previews and the docs home use the same photos.

**Before a real launch:** these are AI pictures of made-up products. That is fine for a demo; a real
shop must show its own goods.

## 2026-12-31 (g) — Audit fixes, 12 new components, look and feel (Claude Code)

**Founder request:** fix everything from the audit, find and fix more bugs, improve the whole
site's look and UX, add more components. Released together with entry (c).

**System**
- Dependencies updated (Next.js 16.5.3 and others); `pnpm audit` finds nothing. MCP route moved to
  `app/api/mcp/route.ts` for mcp-handler 2, tested live.
- Registry URLs come from the Vercel environment (`lib/registry-url.ts`, ported from PR 1).
- Components now install with the commerce colours they use (`cssVars` per item). Verified by
  installing all 50 into an empty project: every file arrives and it type checks.
- Security headers, 404 and error pages, sitemap, robots, icon, sharing image, page titles.
- MCP and site search rank by how many of the search words match.

**12 components** (list in COMPONENTS.md), each with research, context.json, states, tests, demo and
docs page. Research was gathered first, but the notes for each were written up right after its code.

**Components fixed:** dates and prices render the same on server and browser; contrast in
filter-panel, product-badge, announcement-bar, slide-to-confirm; store-nav's "Cart" text can be
translated; cart-page no longer says "0 items" while loading; `headingAs` on cart-page and
order-confirmation; wishlist-toggle's spoken name matches its visible text.

**Site:** home page gained three sections (why, same task with two agents, demo store) and a footer
on every page; Components is grouped, with a sticky filter bar and sideways rows on phones; demos
load as they come near the screen; comparison page restyled.

**Demo store:** drawn product pictures, one per colour, replace the circles; product page uses
size-guide, delivery-estimate, bundle-builder, review-form, product-carousel, sticky-buy-bar and
cart-toast; price filter; filters collapse on phones; checkout checks the address and moves focus;
the order survives a reload. Bugs fixed: Buy now opened the cart over checkout; repeated adds could
exceed stock; the sale price was hidden until a size was picked.

**Checked:** all tests, lint, types, production build; axe on 268 page views (light, dark, phone,
desktop) and 402 component states; scripted purchase, undo, bundle, filter and reload flows in Edge.
**Not checked:** screen readers, real phones, Safari, Firefox.

**Defaults for the founder to review**
- Which 12 components, and their names (`sale-countdown` rather than countdown-timer).
- Home page wording, especially "The details stores get wrong, already right".
- The drawn product pictures; real photos could replace them.

**Next:** founder OK to commit, push and redeploy, then close PR 1 (its fix is included here).
GitHub settings (branch protection, Dependabot, description) are founder actions.

## 2026-12-31 (f) — UI/UX and system audit (Claude Code)

Read-only audit requested by the founder; no product code changed. Full report:
[docs/audits/2026-12-31-audit.md](./audits/2026-12-31-audit.md).

**Top findings:** live install commands point to localhost (PR 1 has the fix, overlaps the
uncommitted redesign); Next.js 16.2.10 has critical advisories, which also fails CI's audit step;
commerce colour tokens are not installed with components; demo checkout accepts a blank address.

**Next:** founder to approve the fixes, then commit, push and redeploy (needs explicit go-ahead).

## 2026-12-31 (e) — Playground surface follows the site theme (Claude Code)

**Founder decision:** the always-dark stage looked wrong in light mode. It is now light on a
light site and dark on a dark one. Supersedes the "full-width dark playground" in entry (b).
The card on the stage still has its own Light/Dark. Local only.

## 2026-12-31 (d) — Playground controls no longer restyle the site (Claude Code)

**Founder feedback:** clicking Light/Dark inside the card panel changed the whole website.

**Did**
- Playground appearance, accent and radius now apply to the card on the stage only
  (`useScopedTheme` in `app/site-theme.tsx`) and are not saved. The card follows the site theme
  until changed; Reset returns it to following the site. Supersedes the "applies to the whole
  docs site" note in entry (b) for the playground.
- The header toggle changes the website. The dock on the home and Components pages still
  restyles the whole site, by design.
- Dialogs opened from the card (cart-drawer) get the card's theme although they render in <body>.
- `build-registry.ts` adds a docs-only `.light` scope to the generated theme.css so a card can be
  light on a dark site. The theme consumers install is unchanged.
- Header background is solid; the blur smeared the dark stage into a grey band.

**Local only** — not committed, pushed or deployed.

## 2026-12-31 (c) — Anatomy and States became pictures (Claude Code)

**Founder feedback:** the Anatomy section "needs to be with infographics"; a table of words did
not show the anatomy.

**Did**
- **Anatomy** (`app/components/anatomy-diagram.tsx`): the live component in the middle, each part
  labelled with a line to the real element. Positions are measured in the browser, so the diagram
  follows theme, accent and radius. Hovering a label outlines its part. Phones and very wide
  components get numbered pins with the list underneath.
- Parts that can't be seen say why: "Show" switches the diagram to the state that has them,
  "Screen reader" marks hidden text, "Optional" marks slots the demo leaves empty.
- **States** (`state-gallery.tsx`): a picture of every state instead of a table.
- **When to use / not to use**: two side-by-side panels with check and cross marks.
- `specimen.tsx` poses a demo by driving its own switches, so nothing is a mock-up.
  `/frame/[name]` (noindex) hosts cart-drawer and store-nav, which need a window of their own.
- `lib/component-visuals.ts` maps anatomy parts to selectors. Words still come only from
  context.json. **When adding a component or changing its anatomy, update this file**;
  `component-visuals.test.ts` fails if they drift apart. It checks counts and state names, not
  that a selector still hits the right element.
- breadcrumbs demo gained the `single` state its context.json already listed.

**Local only** — not committed, pushed or deployed.

## 2026-12-31 (b) — Whole docs site rebuilt around live components (Claude Code)

**Founder feedback:** home page still looked bad; the entry below only touched the component page.
Supersedes its layout (light side panel, docs sidebar, max-w-7xl shell).

**Did**
- **Home** (`app/page.tsx`): centered hero, two actions (browse / copy agent prompt), then a wall
  of 12 live components, each with Copy prompt. Footer holds registry.json and the MCP endpoint.
- **Components index**: all 38 as live tiles with group chips (brief §5 groups, in
  `lib/component-groups.ts`; unlisted items fall into "More") and search. Docs sidebar removed.
- **Component page**: full-width dark playground; the demo's own state switcher is docked to the
  stage by CSS. Still generated from context.json + registry JSON, nothing dropped except the
  meta chips. "Pairs with" is now live tiles.
- **Site theme** (`app/site-theme.tsx`, `app/site.css`): dark, accent and radius apply to the
  whole docs site and persist in localStorage. Demo store keeps its own brand.
- Inter now loads (next/font); it was named in tokens but never loaded.
- **Demo framing** (`app/components/demo-frame.tsx`): per-demo width/zoom; demos render in the
  browser only, because server vs visitor date formats broke hydration.

**Bugs fixed:** fixture images 404'd (`/img/*.jpg` never existed) → new original SVG product art;
line-item quantity buttons collapsed and the remove text wrapped in narrow rows (CSS only, names
and behavior unchanged); demo links (`/products/...`) led to 404s, now inert in the docs.

**Defaults for founder review:** default preview accent is near-black "Ink", not the registry's
mid-gray `--primary` (it read as disabled); generated theme.css unchanged. Product art is
placeholder illustration. Default site theme is light, per the earlier choice.

**Known, not fixed**
- order-tracking-timeline, order-history-item, reviews-section and stock-indicator format dates in
  the runtime locale, so consumers who server-render them without `locale` can hit hydration
  mismatches.
- cart-page and product-grid use window breakpoints, not container queries.

**Local only** — not committed, pushed or deployed.

## 2026-12-31 — Component playground visual overhaul → bencho-style immersive stage (Claude Code)

**Founder feedback:** the preview-first rebuild (2026-11-29) was functionally right but looked
"like shit" — flat, cramped, docs-like. Re-studied bencho.dev's detail page; its quality comes
from a large **dark immersive stage** that frames the component like a product shot, beside a
**dedicated controls panel**, with generous padding + large radii + high-contrast CTA. Mine was a
thin control strip over a small dotted box in a narrow column. Founder picked **Full immersive
playground** (via AskUserQuestion: stage goes dark even though the rest of the site stays light).

**Did** — rebuilt the playground; still 100% generated from context.json + registry JSON:
- `app/components/[name]/preview-stage.tsx` — **rewritten** into a two-panel playground. LEFT: a
  fixed dark canvas (radial dot grid + vignette, brand-neutral oklch so it stays dark in light
  site mode), `min-h-[460px]`, with a centered **Preview / Code / Prompt** pill and a contextual
  copy button; the demo floats in a `bg-card` card with shadow. Code view gets a dark code surface
  + file switcher; Prompt view shows the agent brief. RIGHT: controls panel (`bg-card`, on-brand
  light) — Appearance (Light/Dark), Accent (6 swatches), Corner radius slider, Viewport
  (Full/Tablet/Phone), Reset, and a high-contrast **Copy install command** CTA with the npx line
  beneath. Theming logic unchanged (inline `--primary`/`--ring`/`--radius`, scoped `.dark`).
- `app/components/[name]/code-panel.tsx` — **deleted**; its Install/Code/Prompt function folded
  into the playground (Code/Prompt = stage toggle; Install = panel CTA).
- `app/components/[name]/page.tsx` — header polished (pill meta chips, 4xl title), passes
  install/files/prompt to PreviewStage, drops the separate CodePanel. Reference section unchanged.
- `app/components/layout.tsx` — docs shell widened `max-w-6xl → max-w-7xl` so the two-panel stage
  has room (index page keeps its own max-w-4xl, unaffected).

**Verify:** `pnpm --filter www typecheck` clean · `pnpm lint` clean · rendered on localhost —
immersive dark stage with floating card, centered toggle, controls panel + install CTA all render.
**Still local only** — not pushed/redeployed (standing decision with founder).

## 2026-11-29 — Component docs redesigned preview-first (bencho.dev-inspired) (Claude Code)

**Founder ask:** make the component docs UI simpler/preview-first like bencho.dev — keep our
style, change the layout, let users copy prompt/code, change theme & style live in the preview,
and "add similar components." Founder picked scope **component pages only** and preview controls
**theme + accent + radius + width** (via AskUserQuestion).

**Analysis first (as asked).** bencho.dev = "Interactive UI Library for AI Agents": a spare flat
index tagged by interaction, detail pages that are preview-first (live canvas → one-liner → props
→ more-like-this), MCP/agent-oriented. Our docs were the opposite — the component page was a
single long column of ~11 text sections from context.json, non-copyable install, no theme switch,
no copy buttons, no preview controls.

**Did** — redesigned the `/components` experience, still **100% generated from context.json +
the registry JSON** (brief §7 step 5 preserved — template changed, not per-component edits):
- `app/components/[name]/preview-stage.tsx` (new, client) — **live re-themeable preview**: Light/
  Dark (scopes the `.dark` token block to the stage), 6 accent swatches (override `--primary`/
  `--ring`/`--primary-foreground` inline), radius slider (override `--radius`), width presets
  (Full/Tablet 768/Phone 375). Nothing global; demonstrates the "one brand.json re-themes
  everything" story. Wraps the existing `DemoLoader` (demos keep their own state switcher).
- `app/components/[name]/code-panel.tsx` (new, client) — copy-first **Install / Code / AI-prompt**
  tabs, each with a one-click Copy (graceful no-op if clipboard blocked). Code reads
  `files[].content`; the **AI prompt** is synthesised from our own context.json (original, public).
- `app/components/[name]/page.tsx` — reordered preview-first: breadcrumb → header+meta chips →
  PreviewStage → CodePanel → tightened full reference (When to use / not, Anatomy, States,
  Behavior, a11y, Data contract, Anti-patterns, Sources, Pairs with — now 2-col where natural,
  nothing dropped).
- `app/components/components-index.tsx` (new, client) + `page.tsx` — index gains instant
  client-side **filter** over a scannable card grid (no fabricated categories — schema has none).
- Verified: `pnpm --filter www typecheck` + `pnpm lint` clean; browser — controls provably drive
  the stage (`--radius:1.5rem`, accent `--primary` emerald, `.dark` scoped, width 375px),
  Install/Code/AI-prompt populate, index filter 38→9 on "cart". Screenshots captured.

**Default flagged:** accent swatch palette (emerald/blue/violet/amber/rose + brand) is my pick,
not from brand tokens — easy to swap. No new tests added for the three app-level client UI files
(brief's test gate targets registry components, not docs-app presentation).

**PROPOSAL — not built (escalation: "adding components").** Founder also said "add similar
[bencho-style] components." Adding interaction/micro-animation components (sliders, toggles,
loaders, dynamic-island, etc.) is out of the commerce brief AND each needs the full protocol
(research §6 → context.json → states → tests → demo switcher → docs). Logged here for a separate
decision: (a) are these in scope for shopcn at all (it's a *commerce* registry), and (b) if yes,
which handful first. Not started.

**Not pushed/deployed** — all local; awaiting founder go-ahead to commit + push + Vercel redeploy
(same pending call as the 2026-08-28 work).

## 2026-08-28 — Tree test (IA findability) of the /demo storefront (Claude Code)

**Founder ask:** "Do Tree Testing." (Also this session: pushed the repo public to
`github.com/rahim1845/shopcn` and deployed the `www` app to Vercel production —
`www-vert-alpha.vercel.app`. Added `apps/www/vercel.json` pinning pnpm; project Root
Directory set to `apps/www`, deploys run from repo root so the workspace lockfile ships.)

**Did** — Ran a tree test on the Field Supply storefront IA. Extracted the real nav tree
from code (`demo/chrome.tsx`, `lib/catalog.ts`, listing/detail pages), defined 8 shopper
tasks with correct-node answers, and produced an **expert heuristic simulation** of the
results (not participant data — labelled as such throughout). Deliverable is an Artifact:
`https://claude.ai/code/artifact/7549fbc4-b38e-4bcb-80e9-4fce2e7f9479` (source in scratchpad
`tree-test.html`).

**Finding — bimodal findability.** Predicted success ~50% (4/8), under the ≥70% practitioner
bar. The buying path passes 4/4 (T1 jacket→Apparel, T5 cheapest→Drinkware+sort, T6 in-stock
filter, T7 tote reviews). Everything post-purchase/support fails 0/4:
- **T2 Track order** — page exists (`/demo/order`) but only reachable after checkout; no
  nav/footer entry.
- **T3 Wishlist** — `wishlist-toggle` saves + persists `savedIds`, but **no page renders
  saved items** anywhere.
- **T4 Returns policy** — copy exists as inert footer text + product "Shipping & Returns"
  tab; no linked policy/Help destination.
- **T8 Contact/Help** — no support surface of any kind.
Root cause: the IA ends at "Order confirmation" — no Account/Help region. Two already-built
registry components (`order-tracking-timeline`, `wishlist-toggle`) are stranded with no doorway.

**Fixes — BUILT (founder approved "fix everything from Tree Testing" this session).** All
composed in the demo layer (`app/demo/*`); **no registry component changed** — StoreNav already
exposed an `accountSlot`, so the Saved affordance needed no component edit. Buying path untouched.
- **Header** (`chrome.tsx`): added a **Saved** link via `accountSlot`, with a live count badge
  off `savedIds`. → fixes T3 entry point.
- **Footer** (`chrome.tsx`): replaced the decorative brand-only footer with a real link nav —
  **Shop** column (Shop all + 4 categories) and **Help** column (Track order, Shipping & returns,
  Contact us, Help center). Trust badges kept as reassurance. → fixes T2/T4/T8 discoverability.
- **New pages**: `/demo/saved` (wishlist view over `savedIds` → product-grid, empty state),
  `/demo/help` (hub), `/demo/help/shipping-returns` (policy: shipping / 30-day returns / repairs),
  `/demo/help/contact` (email + order-tracking pointer; honest "fictional store" note).
- **`/demo/order`**: empty state reworked from a dead "No recent order" into a real **Track your
  order** destination (now linked from footer Help). → fixes T2.
- Verified: `pnpm --filter www typecheck` + `pnpm lint` clean; browser — Saved count 0→2 live,
  footer links wired, `/demo/saved` renders saved items, all Help routes + order = 200. (Preview
  screenshots hit an environment `UnknownVizError`; verified functionally via DOM + fetch.)

**Deferred (minor, noted not fixed):** T6 "in-stock filter" — node choice already passes; the
availability filter exists but is visually low-emphasis. That's a CRO/visual-emphasis tweak, not
an IA gap, so left for a separate pass rather than touching the filter-panel contract.

**Honest next step** (in the deliverable §6): this simulation reliably finds *structural*
gaps but not real rates on ambiguous tasks (T4, T6). To get defensible numbers — pilot
moderated w/ 5 users, then run the same 8 tasks unmoderated on Treejack/Maze with ~50
participants; ship IA at ≥70% success / ≥60% directness; card-sort the Help/Support labels.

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
