# Architecture

Condensed from the brief (§2–§4) — the brief wins on any conflict.

## Monorepo (pnpm)

```
shopcn/
  packages/
    types/            # commerce types: Product, Variant, Price, Money, Cart, LineItem, Order, Address
    tokens/           # brand.json -> OKLCH ramps (contrast-checked) -> CSS variables
    registry/         # one folder per component: <name>.tsx, context.json, <name>.test.tsx, demo.tsx
  apps/
    www/              # Next.js docs site: /registry.json, /r/[name].json, MCP endpoint, docs from context.json, theme playground
    demo-store/       # fictional store built ONLY from registry components
  docs/               # GOALS, ARCHITECTURE, COMPONENTS, BUILDLOG, CHECKLIST, research/
```

## Guardrails (non-negotiable, brief §2)

- Built on shadcn/ui primitives + conventions (Tailwind v4, CSS variables,
  copy-into-project distribution). Never rebuild base primitives.
- Data-agnostic: components consume typed interfaces from `@shopcn/types`;
  no platform SDKs (Shopify/Medusa) in v1.
- Web-only, responsive, WCAG 2.1 AA, RTL-safe. No React Native.
- Payment components are UI only; no payment processing logic.
- Context content = original synthesis, public sources only.

## Distribution channels

1. shadcn CLI via hosted registry, incl. `registry:base` full-system install.
2. MCP endpoint: search / get-component / get-context.
3. SKILL.md teaching agents the system conventions.

Registry/MCP mechanics: see [research/registry-and-mcp.md](./research/registry-and-mcp.md).

## context.json

Schema v0 lives in the brief §4. Required for every component; single source
generating both the docs page and the AI context. Versioned via `specVersion`.

## Tooling decisions made at scaffold (step 0)

Logged in BUILDLOG 2026-07-12; summary: ESLint flat config + typescript-eslint,
Vitest workspace-wide, TS strict with `moduleResolution: bundler`, CI on GitHub
Actions (lint + typecheck + test), apps left as README placeholders until their
build-order steps.
