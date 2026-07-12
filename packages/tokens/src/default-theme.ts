/**
 * The default shopcn brand.
 *
 * FOUNDER REVIEW (Rahim): these values are a deliberate placeholder default —
 * near-black primary in the shadcn tradition (lets store product imagery own
 * the color), tinted neutrals for warmth, shadcn's 0.625rem radius. Swap
 * freely; everything downstream regenerates. Logged in BUILDLOG 2026-07-12.
 */

import type { BrandConfig } from "./brand";
import { generateTheme } from "./theme";
import type { ResolvedTheme } from "./theme";

export const defaultBrand: BrandConfig = {
  name: "shopcn",
  colors: {
    primary: "#18181b",
    destructive: "#dc2626",
    success: "#16a34a",
    warning: "#d97706",
  },
  radius: 0.625,
  tone: "tinted",
  typography: {
    sans: "Inter, ui-sans-serif, system-ui, sans-serif",
  },
};

let cached: ResolvedTheme | undefined;

/** The resolved default theme (generated once, cached). */
export function defaultTheme(): ResolvedTheme {
  cached ??= generateTheme(defaultBrand);
  return cached;
}
