/**
 * brand.json → resolved theme: the full shadcn CSS-variable set (light+dark)
 * plus shopcn commerce tokens, every text-on-surface pair contrast-enforced.
 *
 * Output shape intentionally matches the shadcn registry `cssVars` field
 * ({ theme, light, dark }) so the same object feeds registry:theme /
 * registry:base items and the docs playground without translation.
 */

import type { BrandConfig } from "./brand";
import { validateBrandConfig } from "./brand";
import {
  clampToSrgb,
  contrastRatio,
  ensureContrast,
  parseColor,
  readableForeground,
  toCssOklch,
} from "./color";
import type { OklchColor } from "./color";
import { buildNeutralRamp, buildRamp } from "./ramp";
import type { Ramp } from "./ramp";

/** Accessible fallbacks for slots most brands don't specify. */
const FALLBACKS = {
  destructive: "oklch(0.577 0.245 27.3)", // red
  success: "oklch(0.527 0.154 150.1)", // green
  warning: "oklch(0.666 0.157 58.3)", // amber
} as const;

export interface ThemeCssVars {
  /** Mode-independent (fonts, radius) — registry cssVars.theme */
  theme: Record<string, string>;
  light: Record<string, string>;
  dark: Record<string, string>;
}

export interface ResolvedTheme {
  brand: BrandConfig;
  cssVars: ThemeCssVars;
  /** Raw ramps for the playground's swatch display. */
  ramps: { primary: Ramp; neutral: Ramp; accent?: Ramp };
}

interface Pair {
  bg: OklchColor;
  fg: OklchColor;
}

/**
 * Builds a bg/fg pair meeting WCAG AA for normal text (4.5:1). The background
 * is nudged when the automatic foreground can't reach the ratio — so even a
 * mid-lightness brand color (worst case) yields a compliant button.
 */
function accessiblePair(bg: OklchColor, minRatio = 4.5): Pair {
  // Work in-gamut and target a small margin above the requirement so
  // serialization rounding can never drop a pair back under the line.
  const target = minRatio + 0.1;
  let current = clampToSrgb(bg);
  let fg = readableForeground(current);
  for (let i = 0; i < 4 && contrastRatio(current, fg) < target; i++) {
    current = ensureContrast(current, fg, target);
    fg = readableForeground(current);
  }
  return { bg: current, fg };
}

/**
 * Some commerce tokens are fills AND text: "-$5.00" in success, a sale price in
 * price-sale. Moves the color until it reads on `surface`, then pairs it.
 */
function textAndFill(color: OklchColor, surface: OklchColor): Pair {
  return accessiblePair(ensureContrast(color, surface, 4.6));
}

/**
 * Generates the resolved theme from an (untrusted) brand config.
 * Validation runs first — this is the single entry point the playground,
 * registry build, and demo store all call.
 */
export function generateTheme(input: unknown): ResolvedTheme {
  const brand = validateBrandConfig(input);
  const tone = brand.tone ?? "tinted";

  const primarySeed = parseColor(brand.colors.primary);
  const primary = buildRamp(primarySeed);
  const neutral = brand.colors.neutral
    ? buildRamp(parseColor(brand.colors.neutral))
    : buildNeutralRamp(primarySeed.h, tone);
  const accent = brand.colors.accent
    ? buildRamp(parseColor(brand.colors.accent))
    : undefined;

  const destructive = parseColor(brand.colors.destructive ?? FALLBACKS.destructive);
  const success = parseColor(brand.colors.success ?? FALLBACKS.success);
  const warning = parseColor(brand.colors.warning ?? FALLBACKS.warning);

  // --- light mode ------------------------------------------------------
  const lightPrimary = accessiblePair(primary[600]);
  const lightAccent = accessiblePair(accent ? accent[600] : primary[100], 4.5);
  // neutral[100] (muted) is the least forgiving light surface.
  const lightDestructive = textAndFill(destructive, neutral[100]);
  const lightSuccess = textAndFill(success, neutral[100]);
  const lightWarning = accessiblePair(warning);

  const light: Record<string, string> = {
    background: toCssOklch(neutral[50]),
    foreground: toCssOklch(neutral[950]),
    card: toCssOklch({ ...neutral[50], l: 1 }),
    "card-foreground": toCssOklch(neutral[950]),
    popover: toCssOklch({ ...neutral[50], l: 1 }),
    "popover-foreground": toCssOklch(neutral[950]),
    primary: toCssOklch(lightPrimary.bg),
    "primary-foreground": toCssOklch(lightPrimary.fg),
    secondary: toCssOklch(neutral[100]),
    "secondary-foreground": toCssOklch(neutral[900]),
    muted: toCssOklch(neutral[100]),
    "muted-foreground": toCssOklch(neutral[700]),
    accent: toCssOklch(lightAccent.bg),
    "accent-foreground": toCssOklch(lightAccent.fg),
    destructive: toCssOklch(lightDestructive.bg),
    "destructive-foreground": toCssOklch(lightDestructive.fg),
    border: toCssOklch(neutral[200]),
    input: toCssOklch(neutral[200]),
    ring: toCssOklch(primary[500]),
    // shopcn commerce tokens
    success: toCssOklch(lightSuccess.bg),
    "success-foreground": toCssOklch(lightSuccess.fg),
    warning: toCssOklch(lightWarning.bg),
    "warning-foreground": toCssOklch(lightWarning.fg),
    "price-sale": toCssOklch(lightDestructive.bg),
  };

  // --- dark mode -------------------------------------------------------
  // Primary buttons in dark mode use a LIGHTER step of the brand ramp so the
  // brand stays vivid on dark surfaces (mirrors shadcn's default approach).
  const darkPrimary = accessiblePair(primary[400]);
  const darkAccent = accessiblePair(accent ? accent[400] : neutral[800], 4.5);
  const darkDestructive = textAndFill({ ...destructive, l: Math.min(destructive.l + 0.1, 0.75) }, neutral[900]);
  const darkSuccess = textAndFill({ ...success, l: Math.min(success.l + 0.12, 0.75) }, neutral[900]);
  const darkWarning = accessiblePair({ ...warning, l: Math.min(warning.l + 0.06, 0.78) });

  const dark: Record<string, string> = {
    background: toCssOklch(neutral[950]),
    foreground: toCssOklch(neutral[50]),
    card: toCssOklch(neutral[900]),
    "card-foreground": toCssOklch(neutral[50]),
    popover: toCssOklch(neutral[900]),
    "popover-foreground": toCssOklch(neutral[50]),
    primary: toCssOklch(darkPrimary.bg),
    "primary-foreground": toCssOklch(darkPrimary.fg),
    secondary: toCssOklch(neutral[800]),
    "secondary-foreground": toCssOklch(neutral[50]),
    muted: toCssOklch(neutral[800]),
    "muted-foreground": toCssOklch(neutral[300]),
    accent: toCssOklch(darkAccent.bg),
    "accent-foreground": toCssOklch(darkAccent.fg),
    destructive: toCssOklch(darkDestructive.bg),
    "destructive-foreground": toCssOklch(darkDestructive.fg),
    border: toCssOklch(neutral[800]),
    input: toCssOklch(neutral[800]),
    ring: toCssOklch(primary[400]),
    success: toCssOklch(darkSuccess.bg),
    "success-foreground": toCssOklch(darkSuccess.fg),
    warning: toCssOklch(darkWarning.bg),
    "warning-foreground": toCssOklch(darkWarning.fg),
    "price-sale": toCssOklch(darkDestructive.bg),
  };

  const sans = brand.typography?.sans ?? "Inter, ui-sans-serif, system-ui, sans-serif";
  const theme: Record<string, string> = {
    "font-sans": sans,
    "font-display": brand.typography?.display ?? sans,
    "font-mono":
      brand.typography?.mono ?? "ui-monospace, SFMono-Regular, Menlo, monospace",
    radius: `${brand.radius ?? 0.625}rem`,
  };

  return {
    brand,
    cssVars: { theme, light, dark },
    ramps: { primary, neutral, accent },
  };
}

/**
 * Text-on-surface pairs that must hold WCAG AA (4.5:1). Exported so tests
 * AND the playground can show a live compliance report to store owners.
 */
export const CONTRACT_PAIRS: ReadonlyArray<[fg: string, bg: string]> = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["muted-foreground", "muted"],
  ["accent-foreground", "accent"],
  ["destructive-foreground", "destructive"],
  ["success-foreground", "success"],
  ["warning-foreground", "warning"],
  // Tokens that are also used as text.
  ["success", "background"],
  ["success", "card"],
  ["price-sale", "background"],
  ["price-sale", "card"],
  ["destructive", "background"],
  ["destructive", "card"],
  ["destructive-foreground", "price-sale"],
];

/** Verifies every contract pair in a mode; returns failures (empty = pass). */
export function auditContrast(
  vars: Record<string, string>,
  minRatio = 4.5
): Array<{ fg: string; bg: string; ratio: number }> {
  const failures: Array<{ fg: string; bg: string; ratio: number }> = [];
  for (const [fgName, bgName] of CONTRACT_PAIRS) {
    const fg = vars[fgName];
    const bg = vars[bgName];
    if (!fg || !bg) {
      failures.push({ fg: fgName, bg: bgName, ratio: 0 });
      continue;
    }
    const ratio = contrastRatio(parseColor(fg), parseColor(bg));
    if (ratio < minRatio) {
      failures.push({ fg: fgName, bg: bgName, ratio });
    }
  }
  return failures;
}
