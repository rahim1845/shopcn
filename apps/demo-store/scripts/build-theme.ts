/**
 * brand.json → app/theme.css for the demo store. This tiny script IS the
 * re-theme demo: change brand.json, run it, the whole store restyles.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { auditContrast, generateTheme, toStylesheet, toTailwindThemeBlock } from "@shopcn/tokens";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const brand: unknown = JSON.parse(readFileSync(join(root, "brand.json"), "utf8"));

const theme = generateTheme(brand);
const lightFailures = auditContrast(theme.cssVars.light);
const darkFailures = auditContrast(theme.cssVars.dark);
if (lightFailures.length > 0 || darkFailures.length > 0) {
  throw new Error(
    `Theme failed WCAG AA audit: ${JSON.stringify([...lightFailures, ...darkFailures])}`
  );
}

// @source: registry components live outside this app's root, so Tailwind's
// auto-detection never scans them — without this their classes don't exist.
const css = `/* GENERATED from brand.json by build-theme.ts — do not edit. */\n@import "tailwindcss";\n@source "../../../packages/registry";\n\n${toTailwindThemeBlock(
  theme.cssVars
)}\n\n${toStylesheet(theme.cssVars)}\n`;
writeFileSync(join(root, "app", "theme.css"), css);
console.log(`theme: ${theme.brand.name} → app/theme.css (WCAG AA verified)`);
