# shopcn

An open-source, AI-native e-commerce design system built on top of
[shadcn/ui](https://ui.shadcn.com).

> Working name — see [shopcn-claude-code-brief.md](./shopcn-claude-code-brief.md),
> the single source of truth for scope, guardrails, and build order.

Three layers:

1. **Components** — 38 core commerce components covering what every online store needs.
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
| `apps/www` | Docs site + registry endpoints + MCP endpoint (placeholder) |
| `apps/demo-store` | Fictional store dogfooding the registry (placeholder) |
| `docs/` | Goals, architecture, component inventory, build log, checklist, research |

## Development

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
```

MIT licensed.
