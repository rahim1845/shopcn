# Repo-level research: shadcn Registry spec, `registry:base`, and MCP server

> Per brief §6 ("Repo-level research — do once, first"). Sources: ui.shadcn.com/docs/registry (+ getting-started, registry-json, registry-item-json, examples), ui.shadcn.com/docs/mcp, ui.shadcn.com/docs/cli. Fetched 2026-07-12. Original synthesis — no copied content.

## 1. What a shadcn registry is

A registry is a code-distribution system consumed by the shadcn CLI. It is framework-agnostic — anything that can serve JSON over HTTP works (Next.js route handlers, static files, etc.). Users install items with `npx shadcn add <url|@namespace/name>`.

Two required schemas:

- **`registry.json`** (the index) — `$schema: https://ui.shadcn.com/schema/registry.json`, plus `name`, `homepage`, and either `items[]` (inline) or `include[]` (relative paths to nested `registry.json` files, resolved and flattened at build time). Item names must be unique across the whole resolved registry. The modular `include` form maps perfectly onto our `packages/registry/<name>/` folder-per-component layout: each component folder can own a small `registry.json`, composed at the root.
- **`registry-item.json`** (per item) — `$schema: https://ui.shadcn.com/schema/registry-item.json`. Key fields:
  - `name`, `type`, `title`, `description`, `author`
  - `files[]`: `{ path, type, target }` — `target` required for `registry:page` / `registry:file`. Target placeholders `@components/`, `@ui/`, `@lib/`, `@hooks/` resolve to the consumer's `components.json` aliases; `~/` is project root.
  - `dependencies` / `devDependencies` (npm, `name@version` supported)
  - `registryDependencies`: other items by shorthand (`"button"` = shadcn built-in), namespace (`"@shopcn/price"`), URL, or local file — this is how shopcn components can depend on shadcn primitives without vendoring them (brief §2: do NOT rebuild base primitives).
  - `cssVars`: `{ theme, light, dark }` maps — the Tailwind v4 way (the old `tailwind` config key is deprecated). This is where `packages/tokens` output plugs in.
  - `css`: extra layers/utilities/keyframes/plugins (`@layer`, `@utility`, `@keyframes`, `@plugin`).
  - `envVars`, `docs` (shown at install time), `categories`, `meta` (arbitrary key/value).

### Item types (relevant to us)

| Type | Use in shopcn |
|---|---|
| `registry:ui` | Single-file primitives (most of our 38 components) |
| `registry:component` / `registry:block` | Multi-file compositions (cart-drawer, checkout blocks, demo-store sections) |
| `registry:base` | **The full-system install** — "a complete design system base" |
| `registry:style` / `registry:theme` | Brand theme distribution (tokens output as cssVars) |
| `registry:lib` / `registry:hook` | `packages/types` output, shared cart hooks etc. |
| `registry:page` / `registry:file` | Demo pages, config files (need explicit `target`) |

### `registry:base` specifics

- Represents a complete design system; has a unique `config` field: `style`, `iconLibrary`, `rsc`, `tsx`, `rtl`, `tailwind.baseColor`, custom `aliases`. Note `rtl` exists — aligns with brief §2 RTL-safe requirement.
- Can `extends` shadcn/ui (inherit primitives — **this is our path**) or `"extends": "none"` for from-scratch systems.
- `registry:style`/`registry:theme` items carry `cssVars` in OKLCH — exactly the shape `packages/tokens` must generate.
- Installed via `shadcn init` (the CLI's `init` supports templates/presets/base selection); individual items via `add`.

## 2. Serving the registry (apps/www)

Two supported modes; both resolve `include` before responding:

1. **Static build**: `shadcn build` compiles `registry.json` → flattened per-item JSON in `public/r/` → served at `/r/<name>.json`. Simple, cacheable; rebuild on change.
2. **Dynamic route handlers** (add `shadcn` as a dependency): `app/r/registry.json/route.ts` uses `loadRegistry()`, `app/r/[name].json/route.ts` uses `loadRegistryItem()` (throws `RegistryItemNotFoundError`). Better for us long-term: the same source of truth can also inject `context.json` content into `meta`/`docs` at serve time.

**Decision for step 5:** start with static `shadcn build` output (fewer moving parts, works on any host), move to dynamic handlers if/when we want context injection or per-request behavior.

Consumers register us once:

```
npx shadcn registry add @shopcn=https://<host>/r/{name}.json
npx shadcn add @shopcn/variant-selector
```

or permanently in their `components.json` under `"registries": { "@shopcn": "https://<host>/r/{name}.json" }`. Testing pre-publish: `shadcn list|search|view|add <local URL>` against `pnpm dev`.

## 3. MCP server

Key finding: **shadcn ships a generic MCP server** (`npx shadcn@latest mcp`, set up via `shadcn mcp init --client claude|cursor|vs-code|codex`). It bridges AI clients to *any* registry configured in `components.json` — browse, search, view, and install items by natural language. So:

- **We do not need to build a custom MCP server to get baseline AI installability.** Any agent with the shadcn MCP + `@shopcn` namespace configured can already search/view/install our components. Our registry item `name`/`description`/`docs` fields must be written for LLM comprehension (docs explicitly recommend this).
- **Our differentiator remains our own MCP endpoint** (brief §3: search / get-component / get-context): the generic server exposes registry items, but our `get-context` tool serving full `context.json` (purpose, states, behavior, anti-patterns, a11y, data contract) is beyond what the generic server returns. Plan: put `context.json` (or a pointer) in each item's `meta` so even generic-MCP consumers get some context, AND ship our own MCP endpoint in apps/www for the full layer.
- Private-registry auth (headers + env vars) exists but is irrelevant for v1 (open source).

## 4. Consequences for our repo layout

- `packages/registry/<name>/` holds `<name>.tsx`, `context.json`, tests, `demo.tsx` — plus we generate/maintain the registry item definition per component. Use root `registry.json` with `include` per component folder (or generate the root at build time from context.json files — decide at step 5).
- Registry file paths in items should use `@/registry` imports per docs guidance; targets map through `@ui/`, `@components/` placeholders so installs land correctly in any consumer project.
- `packages/tokens` must output the `cssVars: { theme, light, dark }` shape (OKLCH) so the same generator feeds both our `registry:theme`/`registry:base` items and the docs-site playground.
- `registry:base` item ("@shopcn/base") = full-system install: extends shadcn/ui, sets `rtl` and aliases, pulls all components via `registryDependencies`. Build it at step 5, not before.

## 5. Open questions (for later steps, not blockers)

- Whether to generate registry.json entries from each component's `context.json` (single source of truth) or hand-maintain both — lean generate; decide when building step 5.
- `shadcn build` vs dynamic handlers on the deployed host (see decision above; revisit with hosting choice).
- Exact `init`/`--base` UX for third-party base items — verify hands-on at step 5 with a scratch consumer app (docs are thin here; CLI has `init --template/--preset/--base` flags).
