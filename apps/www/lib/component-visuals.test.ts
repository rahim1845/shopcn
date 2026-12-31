import { readdirSync, existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { groupOf } from "./component-groups";
import { VISUALS } from "./component-visuals";

const registry = fileURLToPath(new URL("../../../packages/registry/", import.meta.url));
const names = readdirSync(registry).filter((n) => existsSync(`${registry}${n}/context.json`));

describe("component visuals", () => {
  it.each(names)("%s: one pointer per anatomy part, and only real states", (name) => {
    const context = JSON.parse(readFileSync(`${registry}${name}/context.json`, "utf8"));
    const demo = readFileSync(`${registry}${name}/demo.tsx`, "utf8");
    const visual = VISUALS[name];
    expect(visual, `add ${name} to VISUALS`).toBeDefined();
    expect(visual!.parts).toHaveLength(context.anatomy.length);

    const tabs = [...(demo.match(/STATES[^=]*=\s*\[([\s\S]*?)\]/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    const recipes = visual!.recipes ?? {};
    const used = [visual!.base, ...visual!.parts.map((p) => p.state), ...Object.keys(recipes)].filter(Boolean) as string[];
    for (const state of used) expect(tabs, `${name}: ${state}`).toContain(recipes[state]?.tab ?? state);
  });

  it.each(names)("%s: has a demo and a gallery group", (name) => {
    const loader = readFileSync(fileURLToPath(new URL("../app/components/[name]/demo-loader.tsx", import.meta.url)), "utf8");
    expect(loader).toContain(`@/registry/${name}/demo`);
    expect(groupOf(name)).not.toBe("more");
  });
});
