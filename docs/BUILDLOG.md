# BUILDLOG

Newest entries first. Every session appends: did / why / result / half-finished.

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
