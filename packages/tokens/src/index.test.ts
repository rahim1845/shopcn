import { describe, expect, it } from "vitest";
import {
  auditContrast,
  BrandValidationError,
  buildRamp,
  contrastRatio,
  defaultTheme,
  generateTheme,
  parseColor,
  RAMP_STEPS,
  toStylesheet,
  toTailwindThemeBlock,
  validateBrandConfig,
} from "./index";

const minimalBrand = { name: "Test", colors: { primary: "#0f766e" } };

describe("brand validation", () => {
  it("accepts a minimal valid brand", () => {
    expect(validateBrandConfig(minimalBrand).name).toBe("Test");
  });

  it("collects every issue, not just the first", () => {
    try {
      validateBrandConfig({ name: "", colors: {}, radius: 99, tone: "loud" });
      expect.unreachable();
    } catch (error) {
      const issues = (error as BrandValidationError).issues;
      expect(issues.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("rejects non-objects and unknown color slots", () => {
    expect(() => validateBrandConfig(null)).toThrow(BrandValidationError);
    expect(() =>
      validateBrandConfig({ name: "x", colors: { primary: "#000", evil: "#fff" } })
    ).toThrow(/not a recognized/);
  });

  it.each([
    "Inter /* ",
    '"Inter',
    "Inter'",
    "url(https://evil.example/x)",
    "a\\",
    "a\nb",
    "Inter,",
    "var(--x",
    "a".repeat(501),
  ])("refuses the font stack %j", (sans) => {
    expect(() => validateBrandConfig({ name: "x", colors: { primary: "#000" }, typography: { sans } })).toThrow(
      /not allowed in a font stack/
    );
  });

  it.each([
    "Geist, sans-serif",
    'var(--font-inter), "Noto Sans", sans-serif',
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "ui-monospace, SFMono-Regular, Menlo, monospace",
    "var(--font-body, Georgia), Source Sans 3",
  ])("accepts the font stack %j", (sans) => {
    expect(() =>
      validateBrandConfig({ name: "x", colors: { primary: "#000" }, typography: { sans } })
    ).not.toThrow();
  });

  it("blocks CSS injection through font stacks", () => {
    expect(() =>
      validateBrandConfig({
        name: "x",
        colors: { primary: "#000" },
        typography: { sans: "Inter; } body { display:none } @import 'evil'" },
      })
    ).toThrow(/not allowed in a font stack/);
  });

  it("rejects garbage color strings at generation time", () => {
    expect(() =>
      generateTheme({ name: "x", colors: { primary: "not-a-color" } })
    ).toThrow(/Unparseable/);
  });
});

describe("ramps", () => {
  it("produces 11 steps with strictly decreasing lightness", () => {
    const ramp = buildRamp(parseColor("#7c3aed"));
    expect(Object.keys(ramp)).toHaveLength(RAMP_STEPS.length);
    for (let i = 1; i < RAMP_STEPS.length; i++) {
      expect(ramp[RAMP_STEPS[i]!]!.l).toBeLessThan(ramp[RAMP_STEPS[i - 1]!]!.l);
    }
  });

  it("preserves the seed hue across the ramp", () => {
    const seed = parseColor("#2563eb");
    const ramp = buildRamp(seed);
    for (const step of RAMP_STEPS) {
      expect(ramp[step]!.h).toBe(seed.h);
    }
  });
});

/**
 * The core guarantee: WHATEVER the brand color, every text-on-surface pair
 * meets WCAG AA (4.5:1) in both modes. Adversarial seeds included: mid-gray
 * (worst case for both black and white text), neon, near-white, near-black.
 */
describe("contrast guarantee", () => {
  const seeds = [
    "#808080", // mid gray — hardest case
    "#7f7fff", // mid-lightness periwinkle
    "#ff0000",
    "#00ff00", // neon green — near-white luminance
    "#ffff00", // yellow — famously hostile to white text
    "#fafafa", // near white
    "#0a0a0a", // near black
    "#e91e63",
    "#0f766e",
    "oklch(0.62 0.25 300)",
  ];

  for (const seed of seeds) {
    it(`holds AA in light+dark for primary=${seed}`, () => {
      const theme = generateTheme({ name: "t", colors: { primary: seed } });
      expect(auditContrast(theme.cssVars.light)).toEqual([]);
      expect(auditContrast(theme.cssVars.dark)).toEqual([]);
    });
  }

  it("holds AA when accent/destructive/success/warning are hostile too", () => {
    const theme = generateTheme({
      name: "t",
      colors: {
        primary: "#808080",
        accent: "#ffff00",
        destructive: "#888888",
        success: "#90ee90",
        warning: "#777777",
      },
    });
    expect(auditContrast(theme.cssVars.light)).toEqual([]);
    expect(auditContrast(theme.cssVars.dark)).toEqual([]);
  });
});

describe("theme output", () => {
  it("matches the shadcn registry cssVars shape", () => {
    const { cssVars } = generateTheme(minimalBrand);
    expect(Object.keys(cssVars).sort()).toEqual(["dark", "light", "theme"]);
    for (const key of ["background", "foreground", "primary", "ring", "border"]) {
      expect(cssVars.light[key]).toMatch(/^oklch\(/);
      expect(cssVars.dark[key]).toMatch(/^oklch\(/);
    }
    expect(cssVars.theme.radius).toBe("0.625rem");
  });

  it("includes shopcn commerce tokens in both modes", () => {
    const { cssVars } = generateTheme(minimalBrand);
    for (const mode of [cssVars.light, cssVars.dark]) {
      for (const token of ["success", "warning", "price-sale"]) {
        expect(mode[token]).toBeDefined();
      }
    }
  });

  it("respects explicit radius, tone and typography", () => {
    const theme = generateTheme({
      ...minimalBrand,
      radius: 0,
      tone: "pure",
      typography: { sans: "Geist, sans-serif" },
    });
    expect(theme.cssVars.theme.radius).toBe("0rem");
    expect(theme.cssVars.theme["font-sans"]).toContain("Geist");
    // pure tone => neutral background has zero chroma
    expect(theme.cssVars.light.background).toMatch(/oklch\([\d.]+ 0 /);
  });

  it("dark mode is actually dark", () => {
    const { cssVars } = generateTheme(minimalBrand);
    const bgLight = parseColor(cssVars.light.background!);
    const bgDark = parseColor(cssVars.dark.background!);
    expect(bgDark.l).toBeLessThan(bgLight.l);
    expect(contrastRatio(bgLight, bgDark)).toBeGreaterThan(7);
  });
});

describe("serializers", () => {
  it("emits :root and .dark blocks", () => {
    const css = toStylesheet(defaultTheme().cssVars);
    expect(css).toContain(":root {");
    expect(css).toContain(".dark {");
    expect(css).toContain("--primary:");
    expect(css).toContain("--success:");
  });

  it("emits a Tailwind v4 @theme inline bridge", () => {
    const block = toTailwindThemeBlock(defaultTheme().cssVars);
    expect(block).toContain("@theme inline");
    expect(block).toContain("--color-primary: var(--primary);");
    expect(block).toContain("--radius-lg: var(--radius);");
  });
});

describe("default theme", () => {
  it("is valid, contrast-clean, and cached", () => {
    const theme = defaultTheme();
    expect(auditContrast(theme.cssVars.light)).toEqual([]);
    expect(auditContrast(theme.cssVars.dark)).toEqual([]);
    expect(defaultTheme()).toBe(theme);
  });
});
