import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validateContext } from "./context-schema";

const registryRoot = join(__dirname, "..");

/** Every component folder (has context.json) in the registry. */
const componentDirs = readdirSync(registryRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(registryRoot, d.name, "context.json")))
  .map((d) => d.name);

describe("context.json schema gate", () => {
  it("finds at least one component", () => {
    expect(componentDirs.length).toBeGreaterThan(0);
  });

  for (const dir of componentDirs) {
    it(`${dir}/context.json is schema-valid and complete`, () => {
      const raw = readFileSync(join(registryRoot, dir, "context.json"), "utf8");
      const json = JSON.parse(raw) as { name?: string };
      expect(validateContext(json)).toEqual([]);
      expect(json.name).toBe(dir);
      // Definition of Done: component, test and demo files exist alongside
      for (const file of [`${dir}.tsx`, `${dir}.test.tsx`, "demo.tsx"]) {
        expect(existsSync(join(registryRoot, dir, file)), `${dir}/${file} missing`).toBe(true);
      }
    });
  }

  it("rejects an invalid context", () => {
    expect(validateContext({ specVersion: "0.1" }).length).toBeGreaterThan(3);
    expect(validateContext(null)).toEqual(["context must be a JSON object"]);
  });
});
