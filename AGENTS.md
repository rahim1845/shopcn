# AGENTS.md — shopcn

## Read before any work (in order)

1. `shopcn-claude-code-brief.md` — single source of truth: scope, guardrails,
   architecture, schemas, research protocol, workflow, Definition of Done,
   build order. Nothing overrides it.
2. `docs/BUILDLOG.md` — newest entries first; check for half-finished work.
3. `docs/CHECKLIST.md` — work ONLY on the next unchecked item unless the
   founder says otherwise.

## Hard rules

- **Escalate to founder (Rahim)** for: visual design direction, naming,
  adding/cutting components, any deviation from the brief, publishing/launch.
- **Research first** (brief §6) BEFORE building any component; save to
  `docs/research/components/<name>.md`.
- **Definition of Done** (brief §8): no component is done without
  context.json + all states + tests (unit, a11y, types) + demo state
  switcher + auto-generated docs page.
- **Original synthesis only** in context content — never reproduce
  paid/copyrighted research (Baymard premium etc.). Public sources only.
- **Scope discipline**: out-of-brief ideas → log in `docs/BUILDLOG.md`,
  don't build.
- **Session end**: update `BUILDLOG.md`; never leave undocumented state.

## Commands

```bash
pnpm install          # install all workspace deps
pnpm lint             # ESLint (root)
pnpm typecheck        # tsc --noEmit across all packages
pnpm test             # vitest across all packages
```

CI order (`.github/workflows/ci.yml`): `pnpm audit --audit-level high`
→ lint → typecheck → test.

Run a single package's tests:
```bash
pnpm --filter @shopcn/registry test
pnpm --filter @shopcn/tokens test
pnpm --filter www test
```

Apps dev server:
```bash
pnpm --filter www dev          # docs site on :3000
```

`apps/www` has a `predev` / `prebuild` step that runs
`tsx scripts/build-registry.ts` to generate `apps/www/public/r/` and
`apps/www/app/theme.css`. These files are gitignored — don't hand-edit them.

## Monorepo structure

pnpm workspace (`pnpm-workspace.yaml`). Node ≥ 20, pnpm 11.29.1.

| Package | Path | Purpose |
|---|---|---|
| `@shopcn/types` | `packages/types` | Commerce types: Product, Variant, Price, Money, Cart, LineItem, Order, Address |
| `@shopcn/tokens` | `packages/tokens` | brand.json → OKLCH ramps → CSS variables |
| `@shopcn/registry` | `packages/registry` | 50 commerce components (one folder each) |
| `www` | `apps/www` | Docs site (Next.js 16), registry endpoints, MCP endpoint |
| `demo-store` | `apps/demo-store` | Fictional storefront dogfooding the registry |

Dependency chain: `registry` → `types`; `www` → `registry` + `tokens` + `types`.

Native build allowlist (pnpm supply-chain gate): only `esbuild` and `sharp`
may run postinstall scripts.

## Component convention

Each component lives at `packages/registry/<name>/` with exactly these files:

```
<name>.tsx           # React component on shadcn/ui primitives, typed props from @shopcn/types
context.json         # REQUIRED — schema v0 (brief §4); validated by lib/context-schema.ts
<name>.test.tsx      # Vitest + Testing Library + jest-axe
demo.tsx             # Live preview with state switcher
```

The template component is `variant-selector` — follow its patterns.

## Test infrastructure

- **Vitest** with jsdom environment, globals enabled (no need to import
  `describe`/`it`/`expect`).
- `vitest.setup.ts` registers `@testing-library/jest-dom` matchers and
  `jest-axe`'s `toHaveNoViolations`.
- Path aliases in tests: `@/lib/*` → `packages/registry/lib/*`,
  `@/registry/*` → `packages/registry/*`.
- A11y tests use `axe()` from `jest-axe` — zero violations required.
- context.json is validated against `lib/context-schema.ts` in tests.

## TypeScript

Extends `tsconfig.base.json` (ES2022, strict, `noUncheckedIndexedAccess`,
`verbatimModuleSyntax`, `isolatedModules`). Registry adds `react-jsx` and
vitest/testing-library types.

ESLint enforces `@typescript-eslint/consistent-type-imports` — always use
`import type` for type-only imports.

## Files generated (don't hand-edit)

- `apps/www/public/r/` — built by `scripts/build-registry.ts`
- `apps/www/app/theme.css` — built by `scripts/build-registry.ts`
- `apps/*/tsconfig.tsbuildinfo` — tsc incremental
- `apps/www/.next/` — Next.js build output

## Conventional commits

Format: `feat(registry): <component-name>`, `fix(tokens): ...`,
`chore(ci): ...`, etc.
