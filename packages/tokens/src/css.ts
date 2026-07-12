/**
 * Serializers: resolved theme → CSS stylesheet / Tailwind v4 @theme block.
 * Pure string building over validated data — no interpolation of anything
 * that hasn't passed brand validation (see brand.ts CSS-injection guards).
 */

import type { ThemeCssVars } from "./theme";

function block(selector: string, vars: Record<string, string>): string {
  const lines = Object.entries(vars)
    .map(([name, value]) => `  --${name}: ${value};`)
    .join("\n");
  return `${selector} {\n${lines}\n}`;
}

/**
 * Full stylesheet: `:root` (theme + light), `.dark` overrides.
 * Drop into any Tailwind v4 / shadcn project's global CSS.
 */
export function toStylesheet(cssVars: ThemeCssVars): string {
  return [
    block(":root", { ...cssVars.theme, ...cssVars.light }),
    block(".dark", cssVars.dark),
  ].join("\n\n");
}

/**
 * Tailwind v4 `@theme inline` bridge so utilities like `bg-primary`,
 * `text-success`, `rounded-lg` resolve to the variables. Mirrors the
 * mapping shadcn's generated globals.css uses, extended with commerce tokens.
 */
export function toTailwindThemeBlock(cssVars: ThemeCssVars): string {
  const colorNames = Object.keys(cssVars.light).filter((n) => n !== "radius");
  const colorLines = colorNames
    .map((n) => `  --color-${n}: var(--${n});`)
    .join("\n");
  return `@theme inline {
${colorLines}
  --font-sans: var(--font-sans);
  --font-display: var(--font-display);
  --font-mono: var(--font-mono);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}`;
}
