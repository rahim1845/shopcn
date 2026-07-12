# CLAUDE.md — shopcn

Read, in this order, before any work:

1. [shopcn-claude-code-brief.md](./shopcn-claude-code-brief.md) — the single source
   of truth: scope, guardrails, architecture, schemas, research protocol, workflow,
   Definition of Done, build order. Nothing here overrides it.
2. [docs/BUILDLOG.md](./docs/BUILDLOG.md) — newest entries first; check for
   half-finished work.
3. [docs/CHECKLIST.md](./docs/CHECKLIST.md) — work ONLY on the next unchecked item
   unless the founder says otherwise.

Hard rules (from the brief, repeated because they gate every task):

- Escalate to the founder (Rahim) instead of deciding alone: visual design
  direction, naming, adding/cutting components, any deviation from the brief,
  publishing/launch actions.
- Research per brief §6 BEFORE building any component; save to
  docs/research/components/<name>.md.
- No component is done without context.json + all states + tests (unit, a11y,
  types) + demo state switcher + auto-generated docs page (brief §8).
- Context content must be original synthesis; never reproduce paid/copyrighted
  research (Baymard premium etc.). Cite public sources only.
- Out-of-brief ideas → log as proposals in docs/BUILDLOG.md, don't build.
- End every session by updating BUILDLOG.md; never leave undocumented state.

Commands: `pnpm install` / `pnpm lint` / `pnpm typecheck` / `pnpm test` (root).
Conventional commits, e.g. `feat(registry): variant-selector`.
