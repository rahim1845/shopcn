# Goals

Condensed from the brief (§1, §8) — the brief wins on any conflict.

## What

shopcn: an open-source, AI-native e-commerce design system on top of shadcn/ui.

1. **Components** — 38 core commerce components plus 12 interactive ones (docs/COMPONENTS.md).
2. **Theming** — brand.json → contrast-safe OKLCH ramps → CSS variables.
3. **Context layer (differentiator)** — context.json per component drives both
   human docs and AI-readable context (registry + MCP).

## Who

Builders who repeatedly create e-commerce UIs: designers, freelancers,
AI/vibe-coders. Store owners benefit via theming but are not the adoption target.

## Success / kill criteria

- Outcome = adoption (stars, installs), not revenue. MIT + portfolio.
- **Kill criterion 1 (Phase 3 gate):** after landing + 90-sec re-theme video launch,
  ≥100 stars or ≥50 signups within 2 weeks, else STOP and reassess.
- **Kill criterion 2 (Phase 2):** side-by-side test — agent WITH shopcn context vs
  plain shadcn must produce visibly better commerce UI; record the comparison.

## Why it should work

~70% cart abandonment stable for a decade; fixing documented checkout UX issues
can lift conversion ~35%; leading sites average ~39 known checkout UX problems.
shopcn encodes the fixes into components so nobody re-guesses them.
