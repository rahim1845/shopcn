/**
 * brand.json schema + validation.
 *
 * A brand file is the ONLY thing a store owner touches to restyle the whole
 * system. Everything else (ramps, CSS variables, dark mode, contrast fixes)
 * is derived. Validation is hand-rolled to keep the generator dependency-light
 * and error messages friendly to non-developers.
 */

export interface BrandTypography {
  /** Body font stack, e.g. "Inter, sans-serif". */
  sans?: string;
  /** Display/heading font stack; falls back to `sans`. */
  display?: string;
  /** Monospace stack (SKUs, order numbers). */
  mono?: string;
}

/**
 * How the neutral ramp relates to the brand hue.
 * - "tinted": neutrals carry a whisper of the primary hue (warmer, branded feel)
 * - "pure":   neutrals are pure gray (clinical, lets product photos dominate)
 */
export type BrandTone = "tinted" | "pure";

export interface BrandColors {
  /** Required. Any CSS color (hex, oklch(), rgb()…). Drives primary + ring. */
  primary: string;
  /** Optional second brand color for highlights/badges. */
  accent?: string;
  /** Overrides the derived neutral base when a brand has a specific gray. */
  neutral?: string;
  /** Error/destructive. Default: accessible red. */
  destructive?: string;
  /** Success (in stock, order confirmed). Default: accessible green. */
  success?: string;
  /** Warning (low stock). Default: accessible amber. */
  warning?: string;
}

export interface BrandConfig {
  /** Store/brand name — used in docs and demo, never in CSS. */
  name: string;
  colors: BrandColors;
  /** Corner radius in rem for the --radius token. Default 0.625 (shadcn). */
  radius?: number;
  typography?: BrandTypography;
  tone?: BrandTone;
}

const COLOR_KEYS = [
  "primary",
  "accent",
  "neutral",
  "destructive",
  "success",
  "warning",
] as const;

export class BrandValidationError extends Error {
  issues: string[];
  constructor(issues: string[]) {
    super(`Invalid brand config:\n- ${issues.join("\n- ")}`);
    this.name = "BrandValidationError";
    this.issues = issues;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Only what a font stack is made of: plain names, closed quotes and var(--x),
 * separated by commas. The stack is written into a stylesheet, where a stray
 * quote, comment or bracket from a hostile brand.json would swallow the rules
 * after it.
 */
const FONT_NAME = String.raw`(?:"[^"\\;{}<>\p{Cc}]+"|'[^'\\;{}<>\p{Cc}]+'|[\p{L}\p{N}_.-]+(?: +[\p{L}\p{N}_.-]+)*)`;
const FONT = String.raw`(?:var\(--[\w-]+(?:, *${FONT_NAME})*\)|${FONT_NAME})`;
const FONT_STACK = new RegExp(`^${FONT}(?: *, *${FONT})*$`, "u");

/**
 * Validates untrusted brand.json input (it may come from a file upload or a
 * playground textarea — treat as hostile). Throws BrandValidationError with
 * every issue found, not just the first.
 */
export function validateBrandConfig(input: unknown): BrandConfig {
  const issues: string[] = [];
  if (!isRecord(input)) {
    throw new BrandValidationError(["brand config must be a JSON object"]);
  }

  if (typeof input.name !== "string" || input.name.trim() === "") {
    issues.push(`"name" must be a non-empty string`);
  } else if (input.name.length > 100) {
    issues.push(`"name" must be 100 characters or fewer`);
  }

  if (!isRecord(input.colors)) {
    issues.push(`"colors" must be an object with at least "primary"`);
  } else {
    if (typeof input.colors.primary !== "string" || input.colors.primary.trim() === "") {
      issues.push(`"colors.primary" is required and must be a CSS color string`);
    }
    for (const key of COLOR_KEYS) {
      const value = input.colors[key];
      if (value !== undefined && typeof value !== "string") {
        issues.push(`"colors.${key}" must be a string when present`);
      }
      if (typeof value === "string" && value.length > 200) {
        issues.push(`"colors.${key}" is suspiciously long — not a CSS color`);
      }
    }
    for (const key of Object.keys(input.colors)) {
      if (!(COLOR_KEYS as readonly string[]).includes(key)) {
        issues.push(`"colors.${key}" is not a recognized color slot`);
      }
    }
  }

  if (input.radius !== undefined) {
    if (typeof input.radius !== "number" || !Number.isFinite(input.radius)) {
      issues.push(`"radius" must be a finite number (rem)`);
    } else if (input.radius < 0 || input.radius > 3) {
      issues.push(`"radius" must be between 0 and 3 rem`);
    }
  }

  if (input.tone !== undefined && input.tone !== "tinted" && input.tone !== "pure") {
    issues.push(`"tone" must be "tinted" or "pure"`);
  }

  if (input.typography !== undefined) {
    if (!isRecord(input.typography)) {
      issues.push(`"typography" must be an object`);
    } else {
      for (const key of ["sans", "display", "mono"] as const) {
        const value = input.typography[key];
        if (value !== undefined && typeof value !== "string") {
          issues.push(`"typography.${key}" must be a string when present`);
        }
        if (typeof value === "string" && (value.length > 500 || !FONT_STACK.test(value.trim()))) {
          issues.push(`"typography.${key}" contains characters not allowed in a font stack`);
        }
      }
    }
  }

  if (issues.length > 0) throw new BrandValidationError(issues);
  return input as unknown as BrandConfig;
}
