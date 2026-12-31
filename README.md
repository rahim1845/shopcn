# shopcn

An open-source, AI-native e-commerce design system built on top of
[shadcn/ui](https://ui.shadcn.com).

> Working name — see [shopcn-claude-code-brief.md](./shopcn-claude-code-brief.md),
> the single source of truth for scope, guardrails, and build order.

Three layers:

1. **Components** — 50 commerce components: product, buying, cart, checkout, discovery, orders and trust.
2. **Theming** — `brand.json` → contrast-safe OKLCH token ramps → CSS variables.
3. **Context** — every component ships a `context.json` (purpose, states, behavior,
   data contract, anti-patterns, a11y) that generates both the human docs page and
   the AI-readable context via registry + MCP.

**Positioning:** the shadcn registry for stores — AI agents build with it correctly,
owners re-theme it without code.

## Repo layout

| Path | What |
|---|---|
| `packages/types` | Data-agnostic commerce types (Product, Variant, Cart, …) |
| `packages/tokens` | brand.json → OKLCH ramps → CSS variables generator |
| `packages/registry` | The components (one folder per component, context.json required) |
| `apps/www` | Docs site, registry endpoints (`/r/*.json`), MCP endpoint (`/api/mcp`) and the demo store (`/demo`) |
| `docs/` | Goals, architecture, component inventory, build log, checklist, research |

## Use it in your project

Add a component to any project that has run `shadcn init`:

```bash
npx shadcn@latest add <site>/r/variant-selector.json
```

Or give your AI agent the MCP endpoint at `<site>/api/mcp`. It can search the
components, read their source and read the rules each one follows.

## Development

```bash
pnpm install
pnpm --filter www dev   # http://localhost:3000
pnpm lint
pnpm typecheck
pnpm test
```

MIT licensed.
