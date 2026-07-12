/**
 * @shopcn/tokens — brand.json → contrast-checked OKLCH ramps → CSS variables.
 *
 * One brand file restyles the whole system:
 *
 *   const theme = generateTheme(brandJson);   // validates + derives + fixes contrast
 *   toStylesheet(theme.cssVars)               // -> :root / .dark CSS
 *   theme.cssVars                             // -> shadcn registry cssVars shape
 *   auditContrast(theme.cssVars.light)        // -> [] when WCAG AA holds
 */

export type { BrandColors, BrandConfig, BrandTone, BrandTypography } from "./brand";
export { BrandValidationError, validateBrandConfig } from "./brand";
export type { OklchColor } from "./color";
export {
  contrastRatio,
  ensureContrast,
  parseColor,
  readableForeground,
  toCssOklch,
} from "./color";
export type { Ramp, RampStep } from "./ramp";
export { buildNeutralRamp, buildRamp, RAMP_STEPS } from "./ramp";
export type { ResolvedTheme, ThemeCssVars } from "./theme";
export { auditContrast, CONTRACT_PAIRS, generateTheme } from "./theme";
export { toStylesheet, toTailwindThemeBlock } from "./css";
export { defaultBrand, defaultTheme } from "./default-theme";
