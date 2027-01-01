/**
 * Builds the hosted shadcn registry from packages/registry (single source of
 * truth) into public/r/*.json, and the theme CSS into app/theme.css.
 *
 * Per item:
 * - description  ← context.json purpose (written for LLM comprehension)
 * - files[].content ← component source, imports rewritten to consumer paths
 * - meta.shopcn  ← the FULL context.json — agents using the generic shadcn
 *   MCP server get the AI context layer without our custom endpoint
 * - registryDependencies ← cross-component imports (absolute /r/ URLs) so
 *   `shadcn add product-card` pulls price automatically
 *
 * Fails loudly if any context.json is schema-invalid — a broken context
 * never ships (Definition of Done, brief §8).
 */

import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { REGISTRY_URL } from "../lib/registry-url";
import { validateContext } from "../../../packages/registry/lib/context-schema";
import type { ComponentContext } from "../../../packages/registry/lib/context-schema";
import {
  auditContrast,
  defaultTheme,
  generateTheme,
  toStylesheet,
  toTailwindThemeBlock,
} from "@shopcn/tokens";

const here = dirname(fileURLToPath(import.meta.url));
const wwwRoot = join(here, "..");
const registryRoot = join(wwwRoot, "..", "..", "packages", "registry");
const typesRoot = join(wwwRoot, "..", "..", "packages", "types", "src");
const outDir = join(wwwRoot, "public", "r");

/** npm packages a component may use → version ranges consumers get. */
const KNOWN_DEPENDENCIES: Record<string, string> = {
  "class-variance-authority": "class-variance-authority@^0.7.1",
  "@radix-ui/react-dialog": "@radix-ui/react-dialog@^1.1.0",
  "@radix-ui/react-tabs": "@radix-ui/react-tabs@^1.1.0",
};

interface RegistryFile {
  path: string;
  type: string;
  target?: string;
  content: string;
}

interface RegistryItem {
  $schema: string;
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: RegistryFile[];
  meta?: Record<string, unknown>;
  cssVars?: { theme: Record<string, string>; light: Record<string, string>; dark: Record<string, string> };
}

function titleCase(kebab: string): string {
  return kebab
    .split("-")
    .map((w, i) => (i > 0 && ["the", "to"].includes(w) ? w : w[0]!.toUpperCase() + w.slice(1)))
    .join(" ");
}

/** Rewrites monorepo import paths to the paths consumers actually have. */
function rewriteImports(source: string): string {
  return source.replaceAll(/@\/registry\/([a-z0-9-]+)\/\1/g, "@/components/shopcn/$1");
}

/** Detects cross-component imports → registry dependency URLs. */
function crossComponentDeps(source: string): string[] {
  return [...source.matchAll(/@\/registry\/([a-z0-9-]+)\//g)].map(
    (m) => `${REGISTRY_URL}/r/${m[1]}.json`
  );
}

/**
 * The npm packages a component needs, at the versions we declare. An unknown
 * one stops the build: left out, the component would install broken.
 */
function npmDeps(source: string, component: string): string[] {
  const deps = new Set<string>();
  for (const [, pkg = ""] of source.matchAll(/^(?:import\s+|(?:import|export|\}).*?\bfrom\s+)["']([^"']+)["'];?\s*$/gm)) {
    if (pkg === "react" || pkg === "react-dom" || /^(\.|@\/)/.test(pkg)) continue;
    const spec = KNOWN_DEPENDENCIES[pkg];
    if (!spec) throw new Error(`${component} imports "${pkg}", which is missing from KNOWN_DEPENDENCIES`);
    deps.add(spec);
  }
  return [...deps];
}

/** Tokens a plain shadcn project doesn't have. */
const COMMERCE_TOKENS = ["success", "success-foreground", "warning", "warning-foreground", "price-sale"];

/**
 * The commerce colors a component uses, shipped with it. Without this they are
 * silently missing in the consumer's project and sale prices render in plain
 * text color. The rest of the theme stays theirs.
 */
function commerceVars(
  source: string,
  vars: { light: Record<string, string>; dark: Record<string, string> }
): RegistryItem["cssVars"] | undefined {
  const used = COMMERCE_TOKENS.filter((token) =>
    new RegExp(`(bg|text|border|ring|fill|stroke|accent|from|to|via)-${token}(?![a-z-])`).test(source)
  );
  if (used.length === 0) return undefined;
  const pick = (from: Record<string, string>) => Object.fromEntries(used.map((t) => [t, from[t]!]));
  return { theme: {}, light: pick(vars.light), dark: pick(vars.dark) };
}

/** Single-file build of @shopcn/types for the registry:lib item. */
function buildCommerceTypesSource(): string {
  const order = ["money.ts", "product.ts", "cart.ts", "address.ts", "order.ts"];
  const parts = order.map((f) => {
    const src = readFileSync(join(typesRoot, f), "utf8");
    // strip intra-package imports; the concatenated file is self-contained
    return src.replace(/^import type .*?;\r?\n/gms, "");
  });
  return `/**\n * shopcn commerce types — generated single-file build of @shopcn/types.\n * Do not edit by hand; installed via the shopcn registry.\n */\n\n${parts.join("\n")}`;
}

function main() {
  mkdirSync(outDir, { recursive: true });

  const componentDirs = readdirSync(registryRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(registryRoot, d.name, "context.json")))
    .map((d) => d.name)
    .sort();

  const items: RegistryItem[] = [];

  // --- registry:lib — commerce types --------------------------------
  items.push({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "commerce-types",
    type: "registry:lib",
    title: "Commerce Types",
    description:
      "Data-agnostic TypeScript contracts every shopcn component consumes: Product, Variant, Price, Money, Cart, LineItem, Order, Address. Map any platform's payloads into these shapes.",
    files: [
      {
        path: "lib/commerce-types.ts",
        type: "registry:lib",
        target: "lib/commerce-types.ts",
        content: buildCommerceTypesSource(),
      },
    ],
  });

  // --- registry:lib — the physics the motion components share --------
  items.push({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "motion",
    type: "registry:lib",
    title: "Motion",
    description:
      "Springs, particle bursts and a snapping scroll track, without dependencies. Also holds IntensityProvider, which sets calm, bold or none for every motion component in the store.",
    files: [
      {
        path: "lib/motion.ts",
        type: "registry:lib",
        target: "lib/motion.ts",
        content: readFileSync(join(registryRoot, "lib", "motion.ts"), "utf8"),
      },
    ],
  });

  // --- registry:theme — default shopcn theme ------------------------
  const theme = defaultTheme();
  items.push({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "theme-default",
    type: "registry:theme",
    title: "shopcn Default Theme",
    description:
      "Contrast-checked OKLCH theme generated from the default shopcn brand.json — includes commerce tokens (success, warning, price-sale) used by the components.",
    cssVars: theme.cssVars,
    files: [],
  });

  // --- components ----------------------------------------------------
  for (const dir of componentDirs) {
    const contextRaw = readFileSync(join(registryRoot, dir, "context.json"), "utf8");
    const context = JSON.parse(contextRaw) as ComponentContext;
    const problems = validateContext(context);
    if (problems.length > 0 || context.name !== dir) {
      throw new Error(`context.json invalid for "${dir}":\n- ${problems.join("\n- ")}`);
    }

    const source = readFileSync(join(registryRoot, dir, `${dir}.tsx`), "utf8");
    const registryDependencies = [
      `${REGISTRY_URL}/r/commerce-types.json`,
      ...(source.includes('"@/lib/motion"') ? [`${REGISTRY_URL}/r/motion.json`] : []),
      ...crossComponentDeps(source),
    ];

    items.push({
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: dir,
      type: "registry:component",
      title: titleCase(dir),
      description: context.purpose,
      dependencies: npmDeps(source, dir),
      registryDependencies: [...new Set(registryDependencies)],
      cssVars: commerceVars(source, theme.cssVars),
      files: [
        {
          path: `registry/${dir}/${dir}.tsx`,
          type: "registry:component",
          target: `components/shopcn/${dir}.tsx`,
          content: rewriteImports(source),
        },
      ],
      meta: { shopcn: { context } },
    });
  }

  // --- write per-item files + index ----------------------------------
  for (const item of items) {
    writeFileSync(join(outDir, `${item.name}.json`), JSON.stringify(item, null, 2));
  }

  const index = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "shopcn",
    homepage: REGISTRY_URL,
    items: items.map(({ name, type, title, description }) => ({
      name,
      type,
      title,
      description,
      files: [],
    })),
  };
  writeFileSync(join(outDir, "registry.json"), JSON.stringify(index, null, 2));

  // --- theme css for the docs site itself ----------------------------
  // .light lets one card stay light while the site around it is dark. Docs
  // only; the theme consumers install has no such class.
  const lightScope = `.light {\n${Object.entries(theme.cssVars.light)
    .map(([name, value]) => `  --${name}: ${value};`)
    .join("\n")}\n}`;
  // @source: registry components live outside this app's root; without this
  // Tailwind never scans them and demo/docs pages render unstyled.
  const css = `/* GENERATED by build-registry.ts — do not edit. */\n@import "tailwindcss";\n@source "../../../packages/registry";\n\n${toTailwindThemeBlock(
    theme.cssVars
  )}\n\n${toStylesheet(theme.cssVars)}\n\n${lightScope}\n`;
  writeFileSync(join(wwwRoot, "app", "theme.css"), css);

  // --- scoped demo-store theme (one-site setup: /demo wraps in .demo-theme)
  const demoBrand: unknown = JSON.parse(
    readFileSync(join(wwwRoot, "app", "demo", "brand.json"), "utf8")
  );
  const demoTheme = generateTheme(demoBrand);
  const failures = auditContrast(demoTheme.cssVars.light);
  if (failures.length > 0) {
    throw new Error(`Demo brand fails WCAG AA: ${JSON.stringify(failures)}`);
  }
  const demoVars = { ...demoTheme.cssVars.theme, ...demoTheme.cssVars.light };
  const demoCss = `/* GENERATED from app/demo/brand.json — do not edit. */\n.demo-theme {\n${Object.entries(
    demoVars
  )
    .map(([name, value]) => `  --${name}: ${value};`)
    .join("\n")}\n}\n`;
  writeFileSync(join(wwwRoot, "app", "demo", "demo-theme.css"), demoCss);

  console.log(
    `registry: ${items.length} items → public/r (components: ${componentDirs.length}) + app/theme.css + demo theme (${demoTheme.brand.name})`
  );
}

main();
