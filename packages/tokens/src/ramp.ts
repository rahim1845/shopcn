/**
 * OKLCH ramp generation.
 *
 * A ramp is 11 steps (50–950, Tailwind-style) of one hue with perceptually
 * even lightness and a chroma curve that tapers at both ends (very light and
 * very dark colors can't hold much chroma in sRGB without clipping).
 */

import type { OklchColor } from "./color";

export const RAMP_STEPS = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
] as const;
export type RampStep = (typeof RAMP_STEPS)[number];
export type Ramp = Record<RampStep, OklchColor>;

/** Perceptual lightness targets per step (OKLCH L, light-mode oriented). */
const LIGHTNESS: Record<RampStep, number> = {
  50: 0.985,
  100: 0.96,
  200: 0.92,
  300: 0.86,
  400: 0.74,
  500: 0.62,
  600: 0.54,
  700: 0.46,
  800: 0.38,
  900: 0.28,
  950: 0.2,
};

/**
 * Chroma multiplier per step: full strength mid-ramp, tapered at the ends.
 * Tapering keeps 50/100 usable as tinted surfaces and 900/950 as rich darks
 * without sRGB gamut clipping washing them out.
 */
const CHROMA_CURVE: Record<RampStep, number> = {
  50: 0.15,
  100: 0.3,
  200: 0.55,
  300: 0.8,
  400: 0.95,
  500: 1,
  600: 1,
  700: 0.92,
  800: 0.8,
  900: 0.62,
  950: 0.48,
};

/**
 * Builds a ramp from a seed color. The seed's hue is kept exactly; its chroma
 * becomes the mid-ramp peak. The seed's own lightness deliberately does NOT
 * anchor a step — owners pick brand colors of wildly varying lightness, and
 * anchoring would make ramps inconsistent between brands. Instead, components
 * always reference semantic tokens mapped from fixed steps.
 */
export function buildRamp(seed: OklchColor): Ramp {
  const peakChroma = Math.min(seed.c, 0.37);
  const ramp = {} as Ramp;
  for (const step of RAMP_STEPS) {
    ramp[step] = {
      l: LIGHTNESS[step],
      c: peakChroma * CHROMA_CURVE[step],
      h: seed.h,
    };
  }
  return ramp;
}

/**
 * Neutral ramp: pure gray, or gray tinted with the brand hue ("tinted" tone).
 * The tint chroma is tiny (0.005–0.012) — perceptible warmth, never "a color".
 */
export function buildNeutralRamp(
  brandHue: number | undefined,
  tone: "tinted" | "pure"
): Ramp {
  const chroma = tone === "tinted" && brandHue !== undefined ? 0.008 : 0;
  const ramp = {} as Ramp;
  for (const step of RAMP_STEPS) {
    ramp[step] = { l: LIGHTNESS[step], c: chroma, h: brandHue };
  }
  return ramp;
}
