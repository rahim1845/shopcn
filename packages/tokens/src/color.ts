/**
 * Color math: parsing, OKLCH manipulation, WCAG 2.1 contrast.
 *
 * OKLCH is the working space (perceptually uniform lightness — critical for
 * generating ramps that FEEL evenly stepped), sRGB is the contrast space
 * (WCAG 2.1 relative luminance is defined over sRGB).
 */

import { clampChroma, formatCss, oklch, rgb } from "culori";
import type { Oklch } from "culori";

export interface OklchColor {
  /** 0–1 perceptual lightness */
  l: number;
  /** chroma, 0 = gray; practical sRGB max ≈ 0.37 */
  c: number;
  /** hue angle 0–360; undefined for true grays */
  h: number | undefined;
}

/**
 * Clamps a color into the sRGB gamut (reduces chroma, preserves l/h).
 * Contrast must be computed on clamped colors — serialization clamps, so an
 * out-of-gamut color would pass a check and then ship different pixels.
 */
export function clampToSrgb(color: OklchColor): OklchColor {
  const clamped = clampChroma(
    { mode: "oklch", l: color.l, c: color.c, h: color.h } satisfies Oklch,
    "oklch"
  );
  return { l: clamped.l ?? 0, c: clamped.c ?? 0, h: clamped.h };
}

/** Parses any CSS color into OKLCH. Throws on garbage input. */
export function parseColor(css: string): OklchColor {
  const parsed = oklch(css);
  if (!parsed) {
    throw new Error(`Unparseable CSS color: "${css}"`);
  }
  return { l: parsed.l ?? 0, c: parsed.c ?? 0, h: parsed.h };
}

/** Serializes to a CSS oklch() string, gamut-clamped to sRGB. */
export function toCssOklch(color: OklchColor): string {
  const inGamut = clampChroma(
    { mode: "oklch", l: color.l, c: color.c, h: color.h } satisfies Oklch,
    "oklch"
  );
  const l = round(inGamut.l ?? 0, 4);
  const c = round(inGamut.c ?? 0, 4);
  const h = round(inGamut.h ?? 0, 2);
  return `oklch(${l} ${c} ${h})`;
}

/** WCAG 2.1 relative luminance of a color (via sRGB). */
export function relativeLuminance(color: OklchColor): number {
  const srgb = rgb({ mode: "oklch", l: color.l, c: color.c, h: color.h });
  if (!srgb) throw new Error("Color left sRGB during conversion");
  const channel = (v: number) => {
    const c = Math.min(1, Math.max(0, v));
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return (
    0.2126 * channel(srgb.r) + 0.7152 * channel(srgb.g) + 0.0722 * channel(srgb.b)
  );
}

/** WCAG 2.1 contrast ratio between two colors, 1–21. */
export function contrastRatio(a: OklchColor, b: OklchColor): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [lighter, darker] = la >= lb ? [la, lb] : [lb, la];
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Picks a readable foreground for `background`: near-white or near-black,
 * whichever contrasts more. If neither reaches `minRatio` (extreme
 * mid-lightness, high-chroma backgrounds), the background itself must be
 * adjusted — see ensureContrast.
 */
export function readableForeground(background: OklchColor): OklchColor {
  const white: OklchColor = { l: 0.985, c: 0, h: background.h };
  const black: OklchColor = { l: 0.145, c: 0, h: background.h };
  return contrastRatio(background, white) >= contrastRatio(background, black)
    ? white
    : black;
}

/**
 * Nudges `background` lightness away from `foreground` until the pair meets
 * `minRatio` (WCAG AA text = 4.5). Chroma and hue are preserved; only
 * lightness moves, in the direction that increases contrast. Returns the
 * adjusted background. Gives up (returns best effort) after bounds are hit —
 * callers assert the ratio in tests, so a silent failure cannot ship.
 */
export function ensureContrast(
  background: OklchColor,
  foreground: OklchColor,
  minRatio = 4.5
): OklchColor {
  let current = clampToSrgb(background);
  if (contrastRatio(current, foreground) >= minRatio) return current;

  const fgIsLighter = relativeLuminance(foreground) > relativeLuminance(current);
  const step = fgIsLighter ? -0.01 : 0.01; // move bg away from fg
  for (let i = 0; i < 100; i++) {
    const next = clampToSrgb({ ...current, l: current.l + step });
    if (next.l < 0 || next.l > 1) break;
    current = next;
    if (contrastRatio(current, foreground) >= minRatio) break;
  }
  return current;
}

/** Formats any culori-representable color for debugging/messages. */
export function debugCss(color: OklchColor): string {
  return formatCss({ mode: "oklch", l: color.l, c: color.c, h: color.h }) ?? "";
}

function round(value: number, places: number): number {
  const f = 10 ** places;
  return Math.round(value * f) / f;
}
