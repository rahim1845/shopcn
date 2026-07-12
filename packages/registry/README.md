# @shopcn/registry (components)

One folder per component (38 total — see docs/COMPONENTS.md):

```
packages/registry/<name>/
  <name>.tsx        # built on shadcn/ui primitives, typed props from @shopcn/types
  context.json      # REQUIRED — schema v0 in the brief §4; generates docs page + AI context
  <name>.test.tsx   # Vitest + Testing Library + jest-axe
  demo.tsx          # live preview with state switcher
```

First component: `variant-selector` (build-order step 3 — it is the template for all others).
Nothing lands here without the research file in docs/research/components/<name>.md first (brief §6),
and nothing is "done" without meeting the Definition of Done (brief §8).

This directory becomes the source for the hosted shadcn registry (modular
`registry.json` with per-folder `include` — see docs/research/registry-and-mcp.md).
Package tooling (package.json, test config) is added at step 3 alongside the
first component, so the empty package doesn't sit in the workspace graph.
